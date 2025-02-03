import React, {
  useRef,
  useState,
  useEffect,
  createRef,
  useCallback,
} from 'react';
import {
  View,
  Platform,
  Animated,
  Vibration,
  PanResponder,
  Dimensions,
} from 'react-native';
import RNFS from 'react-native-fs';
import { useDispatch } from 'react-redux';
import AudioRecorderPlayer, {
  AVModeIOSOption,
  AVEncodingOption,
  AudioSourceAndroidType,
  AudioEncoderAndroidType,
  AVEncoderAudioQualityIOSType,
  RecordBackType,
} from 'react-native-audio-recorder-player';
import {
  Waveform,
  RecorderState,
  UpdateFrequency,
  type IWaveformRef,
} from '@simform_solutions/react-native-audio-waveform';
import { useFocusEffect } from '@react-navigation/native';

import { setAudioRecording, setAudioRecordTime } from 'store/redux/draftSlice';
import {
  getAudioRecording,
  useAudioRecording,
  getAudioRecordTime,
  useAudioRecordTime,
} from 'store/redux/reduxHook';
import {
  mediaObjContructor,
  handleSendMediaMessage,
  updateTypingGoneStatus,
} from 'lib/mirrorfly-utils';
import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import IconButton from 'components/icon-button';
import { useAppState } from 'hooks/useAppState';
import Caption from 'components/typography/caption';
import RippleAnimation from 'components/ripple-animation';
import { formatMillisecondsToTime } from 'lib/utils/chat';
import { audioRecord, uriPattern } from 'lib/constants/chat';
import { audioRecordPermission } from 'lib/utils/permissions';
import MicIcon from 'assets/svgs/mic.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import RecordIcon from 'assets/svgs/record-a.svg';
import UnlockIcon from 'assets/svgs/unlock.svg';
import SendIcon from 'assets/svgs/send-btn.svg';
import PlayIcon from 'assets/svgs/voice-play.svg';
import AudioStop from 'assets/svgs/audio-stop.svg';
import DoubleRightIcon from 'assets/svgs/double-right.svg';

interface Props {
  userId: string;
  image: string;
  nickName: string;
  chatUser: string;
}

let audioRecordClick = 0;
let fileName = {};
let fileInfo = {} as unknown as any;

const screenWidth = Dimensions.get('window').width;
const cancelXThreshold = screenWidth / 3;
const cancelYThreshold = -50;

const audioRecorderPlayer = new AudioRecorderPlayer();
const audioRecordRef = createRef();
// @ts-ignore
audioRecordRef.current = {};

function AudioRecorderButton({ userId, image, nickName, chatUser }: Props) {
  const dispatch = useDispatch();
  const appState = useAppState();
  const user = useUser(state => state.user);
  const liveWaveRef = useRef<IWaveformRef>(null);
  const [liveRecorderState, setLiveRecorderState] = useState<
    RecorderState | ''
  >();
  const isAudioRecording = useAudioRecording(userId);
  const recordSecs = useAudioRecordTime(userId) || 0;
  const [recordTime, setRecordTime] = useState(
    formatMillisecondsToTime(recordSecs) || '00:00',
  );

  const [slidedUp, setSlidedUp] = useState(false);

  const jumpAnim = useRef(new Animated.Value(0)).current;
  const growAnim = useRef(new Animated.Value(1)).current;
  const panRef = useRef(new Animated.ValueXY({ x: 0.1, y: 0 })).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        onStartRecord();
      },
      onPanResponderMove: (_, gesture) => {
        panRef.x.setValue(gesture.dx);
        panRef.y.setValue(gesture.dy);

        if (gesture.dx < -cancelXThreshold) {
          onCancelRecord();
        }

        if (gesture.dy < cancelYThreshold && !slidedUp) {
          setSlidedUp(true);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > -50 && gesture.dy > -50) {
          onStopRecord();
        }

        Animated.spring(panRef, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false,
        }).start();

        panRef.x.setValue(0);
        panRef.y.setValue(0);
      },
    }),
  ).current;

  const startLiveRecording = async () => {
    liveWaveRef.current
      ?.startRecord({
        updateFrequency: UpdateFrequency.high,
      })
      .then()
      .catch();
  };

  const onStartRecord = useCallback(async () => {
    Vibration.vibrate(100);

    try {
      audioRecordClick += 1;
      const res = await audioRecordPermission();

      if (res === 'granted') {
        // @ts-ignore
        fileName[userId] = `MFRN_${Date.now() + audioRecordClick}`;

        const path = Platform.select({
          // @ts-ignore
          ios: `file://${RNFS.DocumentDirectoryPath}/${fileName[userId]}.aac`,
          // @ts-ignore
          android: `${RNFS.CachesDirectoryPath}/${fileName[userId]}.mp3`,
        });

        const audioSet = {
          AudioEncoderAndroid: AudioEncoderAndroidType.AAC,
          AudioSourceAndroid: AudioSourceAndroidType.MIC,
          AVModeIOS: AVModeIOSOption.measurement,
          AVEncoderAudioQualityKeyIOS: AVEncoderAudioQualityIOSType.high,
          AVNumberOfChannelsKeyIOS: 2,
          AVFormatIDKeyIOS: AVEncodingOption.aac,
        };

        await startLiveRecording();

        await audioRecorderPlayer.startRecorder(path, audioSet);

        dispatch(setAudioRecording({ userId, message: audioRecord.RECORDING }));
      }
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  }, []);

  const onStopRecord = useCallback(async () => {
    Vibration.vibrate(50);

    try {
      if (!getAudioRecording(userId)) {
        return;
      }

      const result = await audioRecorderPlayer.stopRecorder();

      await liveWaveRef?.current?.stopRecord();
      setSlidedUp(false);
      panRef.setValue({ x: 0.1, y: 0 });
      dispatch(setAudioRecording({ userId, message: audioRecord.STOPPED }));

      if (uriPattern.test(result)) {
        fileInfo[userId] = await RNFS.stat(result);
        fileInfo[userId].fileCopyUri = result;
        fileInfo[userId].duration = getAudioRecordTime(userId);
        // @ts-ignore
        fileInfo[userId].name = fileName[userId];
        fileInfo[userId] = mediaObjContructor('AUDIO_RECORD', fileInfo[userId]);
        fileInfo[userId].audioType = 'recording';
        fileInfo[userId].type = 'audio/mp3';

        sendAudioMessage();
      }
    } catch (error) {
      console.log('Failed to stop audio recording:', error);
    }
  }, []);

  const onPauseResumePress = () => {
    if (isAudioRecording === audioRecord.PAUSED) {
      onResumeRecord();
    } else {
      onPauseRecord();
    }
  };

  const onPauseRecord = useCallback(async () => {
    try {
      audioRecorderPlayer.pauseRecorder();
      liveWaveRef?.current?.pauseRecord();

      dispatch(setAudioRecording({ userId, message: audioRecord.PAUSED }));
    } catch (error) {
      console.log(error);
    }
  }, []);

  const onResumeRecord = useCallback(async () => {
    try {
      await audioRecorderPlayer.resumeRecorder();
      await liveWaveRef?.current?.resumeRecord();

      dispatch(setAudioRecording({ userId, message: audioRecord.RECORDING }));
    } catch (error) {
      console.log(error);
    }
  }, []);

  const onCancelRecord = useCallback(async () => {
    try {
      await audioRecorderPlayer.stopRecorder();
      await liveWaveRef?.current?.stopRecord();
    } catch (error) {
      console.log({ error });
    }

    // @ts-ignore
    if (fileInfo[userId]?.fileCopyUri) {
      // @ts-ignore
      RNFS.unlink(fileInfo[userId].fileCopyUri);
    }

    onResetRecord();
  }, [fileInfo]);

  const stopAudioRecord = useCallback(() => {
    if (getAudioRecording(userId)) {
      // @ts-ignore
      audioRecordRef.current.onStopRecord?.();
      liveWaveRef?.current?.stopRecord();
    }
  }, []);

  async function sendAudioMessage() {
    try {
      const updatedFile = {
        fileDetails: fileInfo[userId],
      };

      const messageData = {
        messageType: 'media',
        content: [updatedFile],
        chatUser,
        metadata: {
          images: `${user?.profile_photo}-p-${image}`,
          nickNames: `${user?.nickname}-n-${nickName}`,
          userIds: `${user?.user_id}-u-${userId}`,
        },
      };

      await handleSendMediaMessage(messageData);
    } catch (error) {
      console.log({ error });
    }
  }

  function setRecordSecs(time: number) {
    dispatch(setAudioRecordTime({ userId, time }));
  }

  function timeValidate(millsec: number) {
    const secs = millsec / 1000;

    if (secs > 300) {
      onStopRecord();
    }
  }

  function onResetRecord() {
    setAudioRecording('');
    setRecordTime('');
    setRecordSecs(0);
    setSlidedUp(false);
    dispatch(setAudioRecording({ userId, message: '' }));

    panRef.setValue({ x: 0.1, y: 0 });
  }

  useFocusEffect(
    useCallback(() => {
      return () => {
        updateTypingGoneStatus(chatUser);
        stopAudioRecord();
      };
    }, [appState]),
  );

  useEffect(() => {
    const animation = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(jumpAnim, {
            toValue: -10,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(jumpAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(growAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(growAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [jumpAnim, growAnim]);

  useEffect(() => {
    return () => stopAudioRecord();
  }, []);

  useEffect(() => {
    // @ts-ignore
    audioRecordRef.current.onStopRecord = onStopRecord;

    function onRecordBackListener(e: RecordBackType) {
      setRecordSecs(e.currentPosition);
      timeValidate(e.currentPosition);
      setRecordTime(formatMillisecondsToTime(e.currentPosition));
    }

    if (isAudioRecording) {
      audioRecorderPlayer.addRecordBackListener(onRecordBackListener);
    } else {
      audioRecorderPlayer.removeRecordBackListener();
    }

    return () => {
      audioRecorderPlayer.removeRecordBackListener();
    };
  }, [isAudioRecording]);

  return (
    <>
      <View
        className={`absolute bottom-8 left-0 right-0 bg-dm-primary rounded-[64px] px-2 overflow-hidden z-50
          ${
            (isAudioRecording === audioRecord.RECORDING ||
              isAudioRecording === audioRecord.PAUSED) &&
            slidedUp
              ? 'opacity-100'
              : 'opacity-0'
          }
        `}>
        <Waveform
          mode="live"
          ref={liveWaveRef}
          candleSpace={2}
          candleWidth={2}
          candleHeightScale={10}
          waveColor="#4D4F61"
          containerStyle={{ maxHeight: 40, height: 40, width: '90%' }}
          onRecorderStateChange={sta => setLiveRecorderState(sta)}
        />
        <View className="absolute top-2.5 right-2 bg-dm-primary">
          <Caption className="text-sm text-txt-dm-primary w-12 ml-2">
            {recordTime}
          </Caption>
        </View>
        <View className="absolute bottom-0.5 left-0 right-0 bg-dm-primary w-full h-2" />
      </View>
      {!slidedUp && (
        <View
          className={`${
            isAudioRecording === audioRecord.RECORDING
              ? 'w-full absolute top-0 left-0 right-[-50px] bottom-0 h-[50px] rounded-[64px] flex-row items-center bg-dm-primary'
              : 'ml-1'
          }`}>
          <Animated.View
            className={`${
              isAudioRecording === audioRecord.RECORDING
                ? 'bg-[#0C88EF] w-[88px] h-[88px] rounded-full items-center justify-center absolute -right-10 bottom-[-16px] z-50'
                : ''
            }`}
            {...panResponder.panHandlers}
            style={{
              transform: [{ translateX: panRef.x }, { translateY: panRef.y }],
            }}>
            <RecordIcon
              stroke={
                isAudioRecording === audioRecord.RECORDING
                  ? '#FFFFFF'
                  : '#717171'
              }
            />
          </Animated.View>
          {isAudioRecording === audioRecord.RECORDING && (
            <>
              <RippleAnimation animateToValue={1}>
                <MicIcon stroke="#C11B17" className="ml-2" />
              </RippleAnimation>
              <Caption className="ml-0.5 text-sm text-txt-dm-primary flex-1">
                {recordTime}
              </Caption>
              <View className="flex-row items-center mr-16">
                <DoubleRightIcon />
                <Caption className="ml-1">Slide to cancel</Caption>
              </View>
              <Animated.View
                className="absolute top-[-95px] right-[-20px] rounded-[64px] bg-[#20233A] w-[50px] h-[148px] flex items-center pt-3"
                style={{
                  transform: [{ translateY: jumpAnim }, { scale: growAnim }],
                }}>
                <UnlockIcon className="mb-2" />
                <DoubleRightIcon className="rotate-[90deg]" />
              </Animated.View>
            </>
          )}
        </View>
      )}
      {(isAudioRecording === audioRecord.RECORDING ||
        isAudioRecording === audioRecord.PAUSED) &&
        slidedUp && (
          <View className="absolute w-full">
            <View className="w-full absolute -top-2 left-0 right-0 bottom-0 z-50 h-[50px] px-1 rounded-[64px] flex-row items-center justify-between">
              <IconButton onPress={onCancelRecord}>
                <TrashIcon color="white" />
              </IconButton>
              <IconButton onPress={onPauseResumePress}>
                {isAudioRecording === audioRecord.PAUSED ? (
                  <PlayIcon fill={COLORS.red} />
                ) : (
                  <AudioStop />
                )}
              </IconButton>
              <IconButton onPress={onStopRecord}>
                <SendIcon />
              </IconButton>
            </View>
          </View>
        )}
    </>
  );
}

export default AudioRecorderButton;
