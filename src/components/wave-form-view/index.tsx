import { ReelCreateData } from 'navigation/screens/add-reel';
import {
  View,
  TouchableOpacity,
  Modal,
  Text,
  PanResponder,
  Animated,
  GestureResponderEvent
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Svg, { Rect } from 'react-native-svg';
import Sound from 'react-native-sound';
import { useState, useEffect, useRef } from 'react';
import SoundIcon from 'assets/svgs/volume-reel.svg';
import CutIcon from 'assets/svgs/cut-reel.svg';
import ReplaceIcon from 'assets/svgs/replace-reel.svg';
import TrashIcon from 'assets/svgs/trash.svg';

interface WaveformViewProps {
  waveformData: string;
  duration: number;
  height: number;
  albumImage: string;
  audioUrl: string;
  barsPerSecond?: number;
  barWidth?: number;
  spacing?: number;
  widthLine: number;
  onSelectionChange?: (startTime: number, endTime: number) => void;
}

function downsamplePeaks(peaks: number[], targetCount: number): number[] {
  if (peaks.length <= targetCount) return peaks;

  const sampled: number[] = [];
  const bucketSize = peaks.length / targetCount;

  for (let i = 0; i < targetCount; i++) {
    const start = Math.floor(i * bucketSize);
    const end = Math.floor((i + 1) * bucketSize);
    const bucket = peaks.slice(start, end);
    const avg = bucket.reduce((sum, val) => sum + val, 0) / bucket.length;
    sampled.push(avg);
  }

  return sampled;
}

function WaveformView({
  waveformData,
  duration,
  height,
  albumImage,
  audioUrl,
  barsPerSecond = 5,
  barWidth = 2,
  spacing = 2,
  widthLine,
  onSelectionChange
}: WaveformViewProps) {
  const [sound, setSound] = useState<Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isCuttingMode, setIsCuttingMode] = useState(false);
  const [selectionPosition, setSelectionPosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pan = useRef(new Animated.Value(0)).current;
  const waveformRef = useRef<View>(null);
  const [waveformLayout, setWaveformLayout] = useState({ x: 0, width: 0 });
  const parsed = JSON.parse(waveformData);
  const originalPeaks: number[] = parsed.peaks;
  const totalBars = Math.min(
    Math.floor(duration * barsPerSecond),
    originalPeaks.length
  );
  const width = totalBars * (barWidth + spacing) - spacing;
  const peaks = downsamplePeaks(originalPeaks, totalBars);
  const maxPeak = Math.max(...peaks) || 1;
  const scaledPeaks = peaks.map(p => (p / maxPeak) * height);
  const centerY = height / 2;
  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setIsDragging(true);
      },
      onPanResponderMove: Animated.event([null, { dx: pan }], {
        useNativeDriver: false,
        listener: (_, gestureState) => {
          if (!isCuttingMode) return;

          const newPosition = Math.max(
            0,
            Math.min(gestureState.dx, waveformLayout.width - widthLine)
          );

          setSelectionPosition(newPosition);

          const startTime = (newPosition / waveformLayout.width) * duration;
          const endTime =
            ((newPosition + widthLine) / waveformLayout.width) * duration;
          onSelectionChange?.(startTime, endTime);
        }
      }),
      onPanResponderRelease: () => {
        setIsDragging(false);
      },
      onPanResponderTerminate: () => {
        setIsDragging(false);
      }
    })
  ).current;

  // Reset position when entering cutting mode
  useEffect(() => {
    if (isCuttingMode) {
      pan.setValue(0);
      setSelectionPosition(0);
    }
  }, [isCuttingMode]);

  function stopPlayback() {
    if (!sound) return;

    sound.stop(() => {
      setIsPlaying(false);
    });
  }

  function handlePlayPause() {
    if (!sound) return;

    if (isPlaying) {
      sound.pause();
      setIsPlaying(false);
    } else {
      sound.play(success => {
        if (success) {
          setIsPlaying(false);
        } else {
          console.log('Playback failed');
        }
      });
      setIsPlaying(true);
    }
  }

  function handleLongPress(event: any) {
    const { pageY } = event.nativeEvent;
    setMenuPosition({ x: 0, y: pageY - 40 });
    setShowMenu(true);
  }

  const handleCutPress = () => {
    setIsCuttingMode(true);
    setShowMenu(false);
  };

  useEffect(() => {
    const newSound = new Sound(audioUrl, '', error => {
      if (error) {
        console.log('Failed to load sound', error);
        return;
      }
    });

    setSound(newSound);

    return () => {
      if (sound) {
        sound.release();
      }
    };
  }, [audioUrl]);

  return (
    <View className='relative'>
      {showMenu ? (
        <View className='rounded-2xl bg-blue-20 py-[3px] px-[10px] mb-2 flex-row items-center justify-between border border-blue-2'>
          <TouchableOpacity
            onLongPress={handleLongPress}
            delayLongPress={200}
            activeOpacity={0.7}
            className='flex-row items-center py-[9px] px-3 rounded-2xl border border-blue-2 bg-dm-primary'>
            <TouchableOpacity
              onPress={handlePlayPause}
              onLongPress={stopPlayback}
              delayLongPress={200}>
              <FastImage
                className='w-6 h-6 rounded-full mr-[9px]'
                source={{
                  uri: albumImage,
                  priority: FastImage.priority.normal
                }}
                resizeMode={FastImage.resizeMode.cover}
              />
            </TouchableOpacity>
            <View style={{ position: 'relative' }}>
              <Svg width={width} height={height}>
                {scaledPeaks.map((barHeight: number, index: number) => (
                  <Rect
                    key={index}
                    x={index * (barWidth + spacing)}
                    y={centerY - barHeight / 2}
                    width={barWidth}
                    height={barHeight}
                    fill='#007AFF'
                    rx={barWidth / 2}
                  />
                ))}
              </Svg>
            </View>
          </TouchableOpacity>
        </View>
      ) : (
        <View className='relative'>
          <View
            ref={waveformRef}
            onLayout={event => {
              const { x, width } = event.nativeEvent.layout;
              setWaveformLayout({ x, width });
            }}
            className='relative'>
            {isCuttingMode && (
              <View
                style={{
                  position: 'absolute',
                  top: -20,
                  left: 0,
                  right: 0,
                  height: height + 20,
                  zIndex: 1
                }}>
                <Animated.View
                  {...panResponder.panHandlers}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: pan,
                    width: widthLine,
                    height: height + 20,
                    backgroundColor: isDragging
                      ? 'rgba(0, 122, 255, 0.3)'
                      : 'rgba(0, 122, 255, 0.2)',
                    borderWidth: 2,
                    borderColor: '#007AFF',
                    borderRadius: 4,
                    shadowColor: '#000',
                    shadowOffset: {
                      width: 0,
                      height: 2
                    },
                    shadowOpacity: 0.25,
                    shadowRadius: 3.84,
                    elevation: 5
                  }}
                />
              </View>
            )}
            <TouchableOpacity
              onLongPress={handleLongPress}
              delayLongPress={200}
              activeOpacity={0.7}
              className='flex-row items-center py-[9px] px-3 rounded-2xl border border-blue-2 bg-dm-primary'>
              <TouchableOpacity
                onPress={handlePlayPause}
                onLongPress={stopPlayback}
                delayLongPress={200}>
                <FastImage
                  className='w-6 h-6 rounded-full mr-[9px]'
                  source={{
                    uri: albumImage,
                    priority: FastImage.priority.normal
                  }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </TouchableOpacity>
              <View style={{ position: 'relative' }}>
                <Svg width={width} height={height}>
                  {scaledPeaks.map((barHeight: number, index: number) => {
                    const x = index * (barWidth + spacing);
                    const isInSelection =
                      isCuttingMode &&
                      x >= selectionPosition &&
                      x <= selectionPosition + widthLine;

                    return (
                      <Rect
                        key={index}
                        x={x}
                        y={centerY - barHeight / 2}
                        width={barWidth}
                        height={barHeight}
                        fill='#007AFF'
                        opacity={isCuttingMode ? (isInSelection ? 1 : 0.4) : 1}
                        rx={barWidth / 2}
                      />
                    );
                  })}
                </Svg>
              </View>
            </TouchableOpacity>
          </View>
          {isCuttingMode && (
            <TouchableOpacity
              onPress={() => {
                setIsCuttingMode(false);
                pan.setValue(0);
                setSelectionPosition(0);
              }}
              className='absolute top-2 right-2 bg-blue-500 px-3 py-1 rounded-full z-10'>
              <Text className='text-white'>Done</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
      <Modal
        visible={showMenu}
        transparent
        animationType='fade'
        onRequestClose={() => setShowMenu(false)}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setShowMenu(false)}
          className='flex-1'>
          <View
            className='flex-row px-[10px] py-[4px] bg-blue-20 w-[228px] rounded-2xl border border-blue-2'
            style={{
              position: 'absolute',
              top: menuPosition.y + 5,
              left: '40%',
              transform: [{ translateX: -62 }]
            }}>
            <TouchableOpacity
              className='flex-col w-1/4 h-[60px] justify-center items-center'
              onPress={() => {}}>
              <SoundIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Volume
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col w-1/4 h-[60px] justify-center items-center'
              onPress={handleCutPress}>
              <CutIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Cut
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col w-1/4 h-[60px] justify-center items-center'
              onPress={() => {}}>
              <ReplaceIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Replace
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-col w-1/4 h-[60px] justify-center items-center'
              onPress={() => {}}>
              <TrashIcon color='white' className='mb-2' />
              <Text className='font-inter font-normal text-[12px] text-lm-primary'>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

export default WaveformView;
