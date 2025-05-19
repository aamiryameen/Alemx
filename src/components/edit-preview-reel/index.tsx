import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Video from 'react-native-video';
import FastImage from 'react-native-fast-image';
import { createThumbnail } from 'react-native-create-thumbnail';

import IconButton from 'components/icon-button';

import { ReelCreateData } from 'navigation/screens/add-reel';

import ArrowIcon from 'assets/svgs/arrow-down.svg';
import ArrowLineIcon from 'assets/svgs/arrow-line.svg';
import FilterIcon from 'assets/svgs/filters-reels.svg';
import MusicIcon from 'assets/svgs/music-reels.svg';
import TextIcon from 'assets/svgs/text-reels.svg';
import SmileIcon from 'assets/svgs/smile-reels.svg';
import CutIcon from 'assets/svgs/cut-reels.svg';
import PlayIcon from 'assets/svgs/play.svg';
import PauseIcon from 'assets/svgs/pause.svg';
import NextReelIcon from 'assets/svgs/next-reel.svg';
import BackReelIcon from 'assets/svgs/back-reel.svg';
import NoteIcon from 'assets/svgs/note.svg';

interface EditPreviewReelProps {
  reel: ReelCreateData;
  setStep: (value: number) => void;
}

function EditPreviewReel({ reel, setStep }: EditPreviewReelProps) {
  const [isPause, setIsPause] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoPlayerRef = useRef(null);
  const [isEnded, setIsEnded] = useState(false);
  const [thumbnails, setThumbnails] = useState<string[]>([]);

  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2).padStart(5, '0');

    return `${mins}:${secs}`;
  }

  function renderReelContent() {
    if (!reel || !reel.content) return null;

    const isVideo =
      reel.content.content.uri.endsWith('.mp4') ||
      reel.content.content.uri.endsWith('.mov') ||
      reel.content.content.uri.endsWith('.avi');
    const uri = reel.content.content.uri.startsWith('/')
      ? `file://${reel.content.content.uri}`
      : reel.content.content.uri;

    const handleRewind = () => {
      if (!videoPlayerRef.current) return;

      if (currentTime >= 5) {
        videoPlayerRef.current.seek(currentTime - 5);
        setIsPause(false);
      } else {
        videoPlayerRef.current.seek(Math.max(duration - 5, 0));
        setIsPause(false);
      }
    };

    const handleForward = () => {
      if (!videoPlayerRef.current) return;

      if (currentTime + 5 >= duration) {
        videoPlayerRef.current.seek(duration);
      } else {
        videoPlayerRef.current.seek(currentTime + 5);
      }
    };

    return (
      <View className='flex-1 border-t'>
        <View className='bg-[#0b0c13] flex-1 relative'>
          {isVideo ? (
            <View className='flex-row items-start pt-[16px] px-[17px] justify-between mb-[46px]'>
              <IconButton
                onPress={() => setStep(2)}
                className='mr-[30px] w-[40px] justify-center'>
                <ArrowIcon
                  color='white'
                  width={30}
                  height={30}
                  className='rotate-180'
                />
              </IconButton>
              <View className='flex-1 rounded-xl overflow-hidden border border-blue-2'>
                <Video
                  ref={videoPlayerRef}
                  source={{ uri }}
                  className='w-full h-full '
                  resizeMode='cover'
                  paused={isPause}
                  onProgress={({ currentTime }) => {
                    setCurrentTime(currentTime);
                    if (currentTime < duration) setIsEnded(false);
                  }}
                  onLoad={({ duration }) => setDuration(duration)}
                  onEnd={() => {
                    setIsEnded(true);
                    setIsPause(true);
                  }}
                />
              </View>
              <IconButton
                className='w-[40px] h-[40px] bg-red-8 rounded-full ml-[30px]'
                onPress={() => setStep(4)}>
                <ArrowLineIcon
                  color='white'
                  width={18}
                  height={18}
                  className='rotate-90'
                />
              </IconButton>
            </View>
          ) : (
            <>
              <View className='absolute z-10 flex-row items-start pt-[16px] px-[17px] justify-between w-full'>
                <IconButton onPress={() => setStep(2)} className='w-[40px]'>
                  <ArrowIcon
                    color='white'
                    width={30}
                    height={30}
                    className='rotate-180'
                  />
                </IconButton>
                <IconButton
                  className='w-[40px] h-[40px] bg-red-8 rounded-full'
                  onPress={() => setStep(4)}>
                  <ArrowLineIcon
                    color='white'
                    width={18}
                    height={18}
                    className='rotate-90'
                  />
                </IconButton>
              </View>
              <View className='flex-1'>
                <FastImage
                  className='h-full object-cover'
                  source={{ uri, priority: FastImage.priority.normal }}
                  resizeMode={FastImage.resizeMode.cover}
                />
              </View>
            </>
          )}
        </View>
        {isVideo && (
          <View className='flex-row items-center justify-between bg-[#0b0c13] py-[10px] px-4'>
            <View className='flex-row items-center w-1/3'>
              <Text className='font-inter font-normal text-[14px] text-lm-primary'>
                {formatTime(currentTime)}
              </Text>
              <Text className='font-inter font-normal text-[14px] text-gray-21 mx-1'>
                /
              </Text>
              <Text className='font-inter font-normal text-[14px] text-gray-21'>
                {formatTime(duration)}
              </Text>
            </View>
            <IconButton
              onPress={() => {
                if (isEnded) {
                  videoPlayerRef.current.seek(0);
                  setIsPause(false);
                  setIsEnded(false);
                } else {
                  setIsPause(!isPause);
                }
              }}
              className='w-1/3'>
              {isEnded || !isPause ? <PauseIcon /> : <PlayIcon />}
            </IconButton>
            <View className='flex-row items-center w-1/3 justify-end'>
              <IconButton onPress={handleRewind} className='mr-[6px]'>
                <BackReelIcon color='white' />
              </IconButton>
              <IconButton onPress={handleForward}>
                <NextReelIcon
                  color={currentTime >= duration ? '#ffffff66' : 'white'}
                />
              </IconButton>
            </View>
          </View>
        )}
        <View className='justify-center px-4 mt-2 pb-5'>
          <>
            {isVideo && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className='max-h-[24px] mt-2'>
                <View className='flex-row items-start'>
                  {Array.from({ length: Math.floor(duration) }).map((_, i) => {
                    const showLabel = i % 5 === 0;
                    return (
                      <View key={i} className='flex-col items-center mr-[20px]'>
                        {showLabel ? (
                          <>
                            <Text className='text-gray-21 font-inter font-normal text-[10px] mb-[4px]'>
                              {i}s
                            </Text>
                          </>
                        ) : (
                          <View className='w-[2px] h-[2px] rounded-full mt-[5px] bg-gray-21' />
                        )}
                      </View>
                    );
                  })}
                  <View className='flex-col items-center'>
                    <Text className='text-gray-21 font-inter font-normal text-[10px]'>
                      {Math.floor(duration)}s
                    </Text>
                  </View>
                </View>
              </ScrollView>
            )}
            <TouchableOpacity className='p-3 rounded-xl bg-dm-primary border border-blue-2 flex-row items-center mt-3'>
              <NoteIcon />
              <Text className='font-inter font-normal text-[14px] text-lm-primary ml-[10px]'>
                Add music
              </Text>
            </TouchableOpacity>
            {isVideo && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className='max-h-[70px] mt-2'>
                {thumbnails.map((uri, index) => (
                  <FastImage
                    className={`h-[70px] w-[40px] object-cover border-l border-t border-b border-dm-primary ${
                      index === 0 && 'rounded-tl-xl rounded-bl-xl'
                    } ${
                      index === thumbnails.length - 1 &&
                      'rounded-tr-xl rounded-br-xl border-r'
                    }`}
                    source={{ uri, priority: FastImage.priority.normal }}
                    resizeMode={FastImage.resizeMode.cover}
                  />
                ))}
              </ScrollView>
            )}
          </>
        </View>
      </View>
    );
  }

  useEffect(() => {
    let isMounted = true;
    console.log(
      'reel.content.content.uri: ' +
        JSON.stringify(reel.content.content.uri, null, 2)
    );

    const generateThumbnails = async () => {
      setThumbnails([]);
      const thumbs: string[] = [];

      const step = 1;
      const maxFrames = 50;
      const totalFrames = Math.min(Math.floor(duration / step), maxFrames);

      for (let i = 0; i < totalFrames; i++) {
        try {
          const result = await createThumbnail({
            url: reel.content.content.uri,
            timeStamp: i * step * 1000
          });
          if (!isMounted) return;

          thumbs.push(result.path);
          setThumbnails(prev => [...prev, result.path]);

          await new Promise(r => setTimeout(r, 100));
        } catch (e) {
          console.warn('Thumbnail error at', i, e);
        }
      }
    };

    if (duration > 0) {
      generateThumbnails();
    }

    return () => {
      isMounted = false;
    };
  }, [duration]);

  return (
    <>
      {renderReelContent()}
      <View className='flex-row items-center justify-between pt-[10px] pb-[32px] px-5 border-t border-gray-2'>
        <TouchableOpacity className='flex-col items-center'>
          <FilterIcon />
          <Text className='font-inter font-normal text-[12px] text-lm-primary mt-2'>
            Filters
          </Text>
        </TouchableOpacity>
        <TouchableOpacity className='flex-col items-center'>
          <MusicIcon />
          <Text className='font-inter font-normal text-[12px] text-lm-primary mt-2'>
            Audio
          </Text>
        </TouchableOpacity>
        <TouchableOpacity className='flex-col items-center'>
          <TextIcon />
          <Text className='font-inter font-normal text-[12px] text-lm-primary mt-2'>
            Text
          </Text>
        </TouchableOpacity>
        <TouchableOpacity className='flex-col items-center'>
          <SmileIcon />
          <Text className='font-inter font-normal text-[12px] text-lm-primary mt-2'>
            Sticker
          </Text>
        </TouchableOpacity>
        <TouchableOpacity className='flex-col items-center'>
          <CutIcon />
          <Text className='font-inter font-normal text-[12px] text-lm-primary mt-2'>
            Crop
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );
}

export default EditPreviewReel;
