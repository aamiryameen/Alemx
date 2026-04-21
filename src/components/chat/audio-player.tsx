import React, {
  useRef,
  useMemo,
  useState,
  useCallback,
} from 'react';
import {
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import {
  Waveform,
  FinishMode,
  PlayerState,
  PlaybackSpeedType,
  type IWaveformRef,
} from '@simform_solutions/react-native-audio-waveform';
import { useFocusEffect } from '@react-navigation/native';

import { COLORS } from 'lib/colors';
import IconButton from 'components/icon-button';
import { useAppState } from 'hooks/useAppState';
import { formatMillisecondsToTime } from 'lib/utils/chat';
import { millisToMinutesAndSeconds } from 'lib/utils/date';
import { MEDIA_STATUS_CONSTANTS } from 'lib/constants/chat';
import type { MediaDownloadStatus } from 'types/mf-sdk';
import PlayIcon from 'assets/svgs/voice-play.svg';
import PauseIcon from 'assets/svgs/voice-pause.svg';


let currentPlayingRef: React.RefObject<IWaveformRef> | undefined;

interface Props {
  media: any;
  msgId: string;
  uri: string;
  mediaStatus: MediaDownloadStatus;
  children: React.ReactNode;
}

function AudioPlayer({ media, msgId, uri, mediaStatus, children }: Props) {
  const appState = useAppState();
  const ref = useRef<IWaveformRef>(null);

  const [playMs, setPlayMs] = useState(0);
  const [panMoving, setPanMoving] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeedType>(1);
  const [playerState, setPlayerState] = useState(PlayerState.stopped);

  const formattedPath = useMemo(() => {
    return uri?.startsWith('file:////') ? uri?.replace('file:///', '') : uri?.replace('file://', '')
  }, [uri]);

  const disabled = useMemo(() => {
    return (mediaStatus !== MEDIA_STATUS_CONSTANTS.LOADED || !uri);
  }, [mediaStatus, uri]);

  const handlePlayPauseAction = async () => {
    if (disabled) return;

    const startNewPlayer = async () => {
      currentPlayingRef = ref;
      if (ref.current?.currentState === PlayerState.paused) {
        await ref.current?.resumePlayer();
      } else {
        await ref.current?.startPlayer({
          finishMode: FinishMode.stop,
        });
      }
    };

    if (
      currentPlayingRef == null ||
      [PlayerState.stopped, PlayerState.paused].includes(
        currentPlayingRef?.current?.currentState as PlayerState
      )
    ) {
      await startNewPlayer();
    } else {
      if (currentPlayingRef?.current?.currentState === PlayerState.playing) {
        await currentPlayingRef?.current?.pausePlayer();
      }

      if (currentPlayingRef?.current?.playerKey !== ref?.current?.playerKey) {
        await startNewPlayer();
      }
    }
  }

  const handleStopAction = async () => {
    ref.current?.stopPlayer();
  };

  const onSpeedChange = useCallback(() => {
    if (speed === 1) {
      setSpeed(1.5);
    }

    if (speed === 1.5) {
      setSpeed(2);
    }

    if (speed === 2) {
      setSpeed(1);
    }
  }, [speed])

  const onPanStateChange = useCallback((moving: boolean) =>{
    if (moving && !panMoving) {
      setPanMoving(true);
    }

    if (!moving && panMoving) {
      setPanMoving(false);
    }
  }, [panMoving]);

  const handleCurrentProgressChange = useCallback((currentProgress: number) => {
    setPlayMs(currentProgress)
  }, [])

  const currentTimeString = formatMillisecondsToTime(playMs);
  const durationString = useMemo(
    () => millisToMinutesAndSeconds(media?.duration),
    [media?.duration, millisToMinutesAndSeconds]
  );

  // useEffect(() => {
  //   if (!appState) {
  //    if (playerState === PlayerState.playing) {
  //      handleStopAction();
  //    }
  //   }
  // }, [appState, playerState]);

  useFocusEffect(
    React.useCallback(() => {
      return () => {
        if (playerState === PlayerState.playing && !appState) {
          handleStopAction();
        }
      };
    }, [appState, playerState]),
  );

  return (
    <>
      <View className='flex-1 relative'>
        <Text className='absolute left-[50px] top-2 text-xs text-white font-int-regular'>
          {(playMs !== 0 && playMs > 0) ? currentTimeString : durationString}
        </Text>
        <View className='flex-row items-center'>
          <TouchableOpacity
            activeOpacity={0.5}
            onPress={onSpeedChange}
            className='w-11 h-[26px] rounded-3xl bg-[#17192C] items-center justify-center'
          >
            <Text className='text-[13px] text-white font-int-regular'>
              {speed}x
            </Text>
          </TouchableOpacity>
          <View className='w-6 flex-row justify-center items-center mr-1.5 ml-11'>
            {mediaStatus === MEDIA_STATUS_CONSTANTS.LOADED && (
              <IconButton onPress={handlePlayPauseAction} disabled={disabled}>
                {playerState === PlayerState.playing ? <PauseIcon width={24} height={24} /> : <PlayIcon width={24} height={24} /> }
              </IconButton>
            )}
            {children}
          </View>
          {!disabled && (
            <Waveform
              mode='static'
              ref={ref}
              path={formattedPath}
              candleSpace={2}
              candleWidth={2}
              candleHeightScale={10}
              waveColor={COLORS.dartWhite}
              scrubColor='#FFFFFF'
              playbackSpeed={speed}
              containerStyle={{ height: 32, width: '100%', flex: 1 }}
              onPlayerStateChange={setPlayerState}
              onPanStateChange={onPanStateChange}
              onCurrentProgressChange={handleCurrentProgressChange}
            />
          )}
        </View>
      </View>
    </>
  );
}

export default AudioPlayer;
