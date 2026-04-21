import React from 'react';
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
  RecordBackType
} from 'react-native-audio-recorder-player';
import {
  Waveform,
  UpdateFrequency,
  type IWaveformRef,
} from '@simform_solutions/react-native-audio-waveform';
import { useFocusEffect } from '@react-navigation/native';
import {
 useAudioRecorder,
} from '@simform_solutions/react-native-audio-waveform/lib/hooks';
 
import {
  setAudioRecording,
  setAudioRecordTime,
} from 'store/redux/draftSlice';
import {
  getAudioRecording,
  useAudioRecording,
  getAudioRecordTime,
  useAudioRecordTime,
} from 'store/redux/reduxHook';
import {
  mediaObjContructor,
  updateTypingGoneStatus,
} from 'lib/mirrorfly-utils';
import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import IconButton from 'components/icon-button';
import { useAppState } from 'hooks/useAppState';
import { sendAudioMessage } from './send-message';
import Caption from 'components/typography/caption';
import { formatMillisecondsToTime } from 'lib/utils/chat';
import { audioRecord, uriPattern } from 'lib/constants/chat';
import { audioRecordPermission } from 'lib/utils/permissions';
import TrashIcon from 'assets/svgs/trash.svg';
import RecordIcon from 'assets/svgs/record-a.svg';
import SendIcon from 'assets/svgs/send-btn.svg';
import PlayIcon from 'assets/svgs/voice-play.svg';
import AudioStop from 'assets/svgs/audio-stop.svg';
import AnimatedRecord from './animated-record';


interface Props {
  userId: string;
  image: string;
  nickName: string;
  chatUser: string;
}

let currentUserId = '',
audioRecordClick = 0,
fileName = {},
fileInfo = {} as unknown as any;

const screenWidth = Dimensions.get('window').width;
const cancelXThreshold = screenWidth / 4;
const cancelYThreshold = -50;

const audioRecorderPlayer = new AudioRecorderPlayer();
const audioRecordRef = React.createRef();
const liveWaveRef = React.createRef<IWaveformRef>();
// @ts-ignore
audioRecordRef.current = {};


const stopAudioRecord = () => {
  if (getAudioRecording(currentUserId)) {
    // @ts-ignore
    audioRecordRef.current.onStopRecord?.();
    liveWaveRef?.current?.stopRecord();
    // liveWaveRef?.current?.stopRecord().then((res) => console.log('live stop')).catch((err) => 'live err');
  }
};

function AudioRecorderButton({ userId, image, nickName, chatUser }: Props) {
  currentUserId = userId;

  const dispatch = useDispatch();
  const touchStartTime = React.useRef(0);
  const appState = useAppState();
  const user = useUser(state => state.user);
  const liveWaveRef = React.useRef<IWaveformRef>(null);
  const isAudioRecording = useAudioRecording(userId);
  const recordSecs = useAudioRecordTime(userId) || 0;
  const recordingTimeout = React.useRef<NodeJS.Timeout | null>(null);

  const { pauseRecording, resumeRecording } = useAudioRecorder();

  const [recordTime, setRecordTime] = React.useState(formatMillisecondsToTime(recordSecs) || '00:00');

  const [slidedUp, setSlidedUp] = React.useState(false);
  const panRef = React.useRef(new Animated.ValueXY({ x: 0.1, y: 0 })).current;

  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => {
        touchStartTime.current = Date.now();

        return true;
      },
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        recordingTimeout.current = setTimeout(() => {
          if (Date.now() - (touchStartTime.current || 0) >= 300) {
            onStartRecord();
          }
        }, 300);
      },
      onPanResponderMove: (_, gesture) => {
        const { dx, dy } = gesture;

        let newX = 0;
        let newY = 0;

        if (Math.abs(dx) > Math.abs(dy)) {
          newX = dx < 0 ? dx : 0;
        } else {
          newY = dy < 0 ? dy : 0;
        }
      
        panRef.x.setValue(newX);
        panRef.y.setValue(newY);

        if (recordingTimeout.current) {
          clearTimeout(recordingTimeout.current);
        }

        if (gesture.dx < -cancelXThreshold) {
          onCancelRecord();
        }

        if (gesture.dy < cancelYThreshold && !slidedUp) {
          setSlidedUp(true);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (recordingTimeout.current) {
          clearTimeout(recordingTimeout.current);
        }

        if (gesture.dx > -50 && gesture.dy > -50) {
          onStopRecord(true);
        }

        Animated.spring(panRef, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();

        panRef.x.setValue(0);
        panRef.y.setValue(0);
      },
    })
  ).current;

  const startLiveRecording = async () => {
    liveWaveRef.current
      ?.startRecord({
        updateFrequency: UpdateFrequency.high,
      })
      .then()
      .catch();
  };

  const onStartRecord = React.useCallback(async () => {
    Vibration.vibrate();

    try {
      audioRecordClick += 1;
      const res = await audioRecordPermission();

      if (res === 'granted') {
        // @ts-ignore
        fileName[userId] = `ALEMX_${Date.now() + audioRecordClick}`;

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

  const onStopRecord = async (hasSend: boolean) => {
    if (hasSend) {
      Vibration.vibrate(50);
    }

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

        if (hasSend) {
          await sendAudioMessage({
            chatUser,
            metadata: {
              images: `${user?.profile_photo}-p-${image}`,
              nickNames: `${user?.nickname}-n-${nickName}`,
              userIds: `${user?.user_id}-u-${userId}`,
            },
            fileDetails: fileInfo[userId],
          });
        }
      }
    } catch (error) {
      console.log('Failed to stop audio recording:', error);
    }
  };

  const onPauseResumePress = async () => {
    if (isAudioRecording === audioRecord.PAUSED) {
      await audioRecorderPlayer.resumeRecorder();

      resumeRecording();

      dispatch(setAudioRecording({ userId, message: audioRecord.RECORDING }));
    } else {
      await audioRecorderPlayer.pauseRecorder();

      await pauseRecording();
      // liveWaveRef?.current?.pauseRecord();
  
      dispatch(setAudioRecording({ userId, message: audioRecord.PAUSED }));
    }
  };

  const onPauseRecord = () => {
    audioRecorderPlayer.pauseRecorder();

    pauseRecording();
    // liveWaveRef?.current?.pauseRecord();

    dispatch(setAudioRecording({ userId, message: audioRecord.PAUSED }));
  };

  // const onResumeRecord = React.useCallback(async () => {
  //   try {
  //     await audioRecorderPlayer.resumeRecorder();
  //     await liveWaveRef?.current?.resumeRecord();

  //     resumeRecording();

  //     dispatch(setAudioRecording({ userId, message: audioRecord.RECORDING }));
  //   } catch (error) {
  //     console.log(error);
  //   }
  // }, [userId, dispatch, setAudioRecording]);

  const onCancelRecord = React.useCallback(async () => {
    try {
      await audioRecorderPlayer.stopRecorder();
      await liveWaveRef?.current?.stopRecord();

      touchStartTime.current = 0;
    } catch (error) {
      console.log({ error })
    }
  
      // @ts-ignore
    if (fileInfo[userId]?.fileCopyUri) {
      // @ts-ignore
      await RNFS.unlink(fileInfo[userId].fileCopyUri);
    }
  
    onResetRecord();
  }, [fileInfo?.[userId]?.fileCopyUri, userId]);

  function setRecordSecs(time: number) {
    dispatch(setAudioRecordTime({ userId, time }));
  }

  function timeValidate(millsec: number) {
    const secs = millsec / 1000;

    if (secs > 300) {
      onStopRecord(true);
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
    React.useCallback(() => {
       return () => {
          updateTypingGoneStatus(chatUser);
          stopAudioRecord();
       };
    }, [appState]),
 );

  React.useEffect(() => {
    return () => stopAudioRecord();
  }, []);

  React.useEffect(() => {
    // @ts-ignore
    audioRecordRef.current.onStopRecord = onStopRecord;

    function onRecordBackListener(e: RecordBackType) {
      setRecordSecs(e.currentPosition);
      setRecordTime(formatMillisecondsToTime(e.currentPosition));
      timeValidate(e.currentPosition);
    }

    if (isAudioRecording === audioRecord.RECORDING) {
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
          ${((isAudioRecording === audioRecord.RECORDING || isAudioRecording === audioRecord.PAUSED) && slidedUp) ? 'opacity-100' : 'opacity-0'}
        `}
      >
          <Waveform
            mode='live'
            ref={liveWaveRef}
            candleSpace={2}
            candleWidth={2}
            candleHeightScale={10}
            waveColor='#4D4F61'
            containerStyle={{ maxHeight: 40, height: 40, width: '90%' }}
          />
          <View className='absolute top-2.5 right-2 bg-dm-primary'>
            <Caption className='text-sm text-txt-dm-primary w-12 ml-2'>
              {recordTime}
            </Caption>
          </View>
          <View className='absolute bottom-0.5 left-0 right-0 bg-dm-primary w-full h-2' />
      </View>
      {!slidedUp && (
        <View
          className={`${isAudioRecording === audioRecord.RECORDING ? 'w-full absolute top-0 left-0 right-[-50px] bottom-0 h-[50px] rounded-[64px] flex-row items-center bg-dm-primary' : 'ml-1'}`}
        >
          <Animated.View
            className={`${isAudioRecording === audioRecord.RECORDING ? 'bg-[#0C88EF] w-[88px] h-[88px] rounded-full items-center justify-center absolute -right-10 bottom-[-16px] z-50' : ''}`}
            {...panResponder.panHandlers}
            style={{
              transform: [
                { translateX: panRef.x },
                { translateY: panRef.y },
              ],
            }}
          >
            <RecordIcon stroke={isAudioRecording === audioRecord.RECORDING ? '#FFFFFF': '#717171'} />
          </Animated.View>
          {isAudioRecording === audioRecord.RECORDING && <AnimatedRecord recordTime={recordTime} />}
        </View>
      )}
      {((isAudioRecording === audioRecord.RECORDING || isAudioRecording === audioRecord.PAUSED) && slidedUp) && (
        <View className='absolute w-full'>
          <View className='w-full absolute -top-2 left-0 right-0 bottom-0 z-50 h-[50px] px-1 rounded-[64px] flex-row items-center justify-between'>
            <IconButton onPress={onCancelRecord}>
              <TrashIcon color='#717171' />
            </IconButton>
            <IconButton onPress={onPauseResumePress}>
              {isAudioRecording === audioRecord.PAUSED ? <PlayIcon fill={COLORS.red} /> : <AudioStop />}
            </IconButton>
            <IconButton onPress={() => onStopRecord(true)}>
              <SendIcon />
            </IconButton>
          </View>
        </View>
      )}
    </>
  );
}

export default AudioRecorderButton;
