import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Video, { VideoRef } from 'react-native-video';
import FastImage from 'react-native-fast-image';
import { createThumbnail } from 'react-native-create-thumbnail';

import IconButton from 'components/icon-button';
import TextReelLine from 'components/text-reel-line';
import StickersReelLine from 'components/stickers-reel-line';

import {
  ReelCreateData,
  ReelStickerData,
  ReelTextsData
} from 'navigation/screens/add-reel';

import ArrowIcon from 'assets/svgs/arrow-up-tiny.svg';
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
import WaveformView from 'components/wave-form-view';

interface EditPreviewReelProps {
  reel: ReelCreateData;
  setPreviewStep: (value: number) => void;
  setStep: (value: number) => void;
  handleChangeText: (text: ReelTextsData) => void;
  setReel: (reel: any) => void;
  handleChangeSticker: () => void;
}

const waveformData =
  '{"peaks": [1, 38, 4, 3, 6, 5, 4, 25, 14, 25, 37, 11, 7, 5, 5, 2, 34, 8, 4, 1, 5, 5, 5, 37, 2, 34, 38, 3, 8, 5, 4, 8, 44, 23, 21, 18, 16, 13, 34, 17, 32, 40, 11, 15, 14, 16, 21, 48, 32, 21, 16, 16, 13, 11, 39, 7, 36, 39, 6, 17, 11, 17, 22, 46, 25, 20, 18, 18, 16, 35, 14, 33, 39, 10, 16, 13, 16, 21, 48, 29, 18, 16, 15, 14, 12, 40, 9, 36, 38, 7, 27, 36, 43, 69, 64, 71, 37, 44, 72, 89, 73, 67, 65, 49, 23, 45, 21, 32, 42, 80, 77, 75, 47, 57, 91, 66, 94, 25, 50, 31, 23, 75, 63, 56, 64, 80, 84, 53, 57, 71, 84, 58, 46, 43, 42, 13, 41, 17, 21, 25, 73, 66, 58, 22, 42, 91, 62, 94, 23, 47, 21, 28, 35, 24, 20, 47, 64, 65, 31, 56, 81, 85, 72, 48, 61, 68, 43, 60, 35, 27, 27, 79, 63, 62, 19, 46, 94, 75, 84, 39, 65, 49, 48, 45, 38, 25, 44, 76, 68, 31, 45, 65, 73, 66, 56, 65, 57, 30, 53, 36, 30, 29, 81, 59, 60, 20, 46, 94, 67, 80, 39, 38, 39, 54, 50, 58, 61, 79, 75, 83, 76, 62, 70, 73, 67, 32, 43, 43, 15, 42, 16, 22, 56, 87, 66, 80, 38, 46, 96, 67, 69, 37, 37, 19, 38, 18, 18, 17, 46, 82, 77, 66, 59, 75, 68, 68, 28, 42, 40, 14, 42, 14, 21, 69, 82, 67, 78, 47, 42, 94, 67, 74, 40, 40, 42, 57, 48, 49, 39, 62, 80, 80, 74, 61, 87, 74, 78, 27, 47, 46, 18, 49, 20, 30, 68, 80, 68, 74, 49, 50, 96, 71, 66, 40, 40, 19, 40, 17, 20, 15, 52, 89, 73, 65, 54, 86, 59, 75, 19, 42, 40, 16, 41, 16, 27, 77, 73, 70, 71, 53, 44, 91, 71, 62, 40, 44, 38, 56, 46, 49, 35, 70, 92, 73, 64, 52, 89, 58, 71, 20, 50, 42, 22, 38, 18, 30, 74, 72, 68, 60, 53, 49, 90, 68, 54, 40, 41, 15, 42, 16, 22, 14, 60, 93, 57, 55, 51, 96, 50, 71, 22, 50, 25, 28, 30, 16, 32, 80, 72, 69, 52, 48, 53, 87, 70, 55, 41, 48, 41, 58, 47, 50, 36, 73, 92, 74, 63, 55, 98, 70, 66, 40, 56, 45, 58, 37, 35, 50, 76, 74, 71, 57, 52, 65, 91, 78, 52, 51, 58, 34, 46, 24, 30, 21, 67, 93, 58, 54, 56, 96, 65, 60, 47, 45, 38, 51, 29, 32, 44, 67, 75, 70, 47, 25, 61, 82, 70, 47, 18, 48, 47, 59, 44, 69, 79, 71, 84, 52, 36, 60, 93, 60, 59, 45, 43, 41, 46, 52, 44, 56, 69, 75, 75, 53, 52, 68, 78, 81, 41, 46, 53, 35, 63, 36, 52, 36, 71, 87, 49, 34, 53, 92, 56, 58, 43, 39, 22, 41, 22, 22, 25, 63, 71, 59, 33, 45, 70, 74, 91, 31, 43, 67, 47, 71, 40, 58, 56, 69, 79, 53, 50, 49, 91, 57, 53, 45, 45, 49, 59, 51, 54, 58, 75, 71, 76, 55, 55, 81, 74, 92, 30, 47, 58, 37, 65, 33, 51, 47, 70, 81, 44, 44, 52, 87, 54, 55, 43, 41, 19, 43, 20, 22, 26, 68, 70, 58, 29, 45, 80, 67, 99, 20, 46, 54, 23, 68, 34, 41, 37, 38, 65, 78, 46, 27, 32, 33, 28, 17, 19, 14, 12, 12, 37, 71, 80, 73, 78, 43, 45, 87, 61, 96, 19, 48, 29, 22, 33, 16, 19, 40, 67, 87, 66, 68, 58, 82, 58, 46, 41, 41, 15, 42, 15, 21, 54, 79, 71, 79, 43, 43, 92, 64, 95, 27, 48, 42, 33, 59, 42, 50, 62, 79, 91, 77, 68, 71, 85, 68, 44, 46, 48, 20, 48, 21, 26, 53, 82, 68, 72, 40, 53, 100, 75, 79, 36, 43, 24, 37, 23, 19, 18, 45, 76, 76, 57, 58, 68, 75, 57, 38, 43, 42, 14, 42, 17, 23, 59, 83, 66, 73, 31, 50, 94, 69, 78, 39, 39, 35, 41, 51, 33, 42, 46, 62, 75, 74, 41, 32, 34, 34, 26, 32, 34, 47, 22, 28, 33, 57, 35, 44, 52, 37, 21, 30, 41, 23, 21, 39, 38, 21, 18, 22, 19, 30, 41, 41, 54, 32, 31, 32, 33, 26, 26, 24, 39, 21, 22, 31, 63, 38, 47, 48, 28, 21, 24, 23, 20, 16, 25, 37, 32, 48, 55, 71, 73, 80, 70, 51, 69, 89, 79, 86, 56, 59, 55, 23, 50, 27, 39, 61, 84, 70, 70, 59, 57, 95, 72, 68, 48, 43, 21, 52, 64, 60, 57, 75, 95, 74, 52, 59, 93, 68, 78, 27, 50, 45, 43, 47, 28, 35, 52, 71, 58, 57, 46, 51, 93, 72, 67, 43, 47, 33, 50, 46, 38, 44, 60, 84, 64, 46, 76, 97, 70, 85, 37, 75, 71, 46, 57, 32, 30, 55, 71, 61, 47, 45, 50, 91, 77, 60, 56, 62, 40, 54, 43, 36, 19, 60, 93, 53, 40, 49, 96, 58, 81, 57, 74, 50, 55, 47, 47, 34, 60, 69, 60, 52, 47, 58, 90, 73, 60, 44, 43, 21, 47, 28, 27, 22, 44, 12, 11, 7, 39, 11, 21, 26, 25, 40, 18, 28, 17, 8, 3, 32, 15, 8, 3, 35, 7, 7, 34, 9, 37, 36, 4, 37, 8, 9, 2, 39, 7, 6, 6, 8, 6, 17, 27, 22, 40, 16, 7, 7, 7, 4, 32, 13, 7, 2, 7, 6, 7, 37, 7, 34, 38, 5, 9, 6, 7, 1]}';
function EditPreviewReel({
  reel,
  setPreviewStep,
  setStep,
  handleChangeText,
  setReel,
  handleChangeSticker
}: EditPreviewReelProps) {
  const [isPause, setIsPause] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const videoPlayerRef = useRef<VideoRef>(null);
  const [isEnded, setIsEnded] = useState(false);
  const [thumbnails, setThumbnails] = useState<string[]>([]);

  function formatTime(seconds: number) {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(2).padStart(5, '0');

    return `${mins}:${secs}`;
  }

  function renderReelContent() {
    if (!reel || !reel.content) {
      return null;
    }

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
        <View className='bg-black-10 flex-1 relative'>
          {isVideo ? (
            <View className='flex-row items-start pt-[16px] px-[17px] justify-between mb-[46px]'>
              <IconButton
                onPress={() => setPreviewStep(1)}
                className='mr-[30px] w-[40px] justify-center'>
                <ArrowIcon color='white' width={30} height={30} />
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
            <View className='flex-1'>
              <View className='flex-row items-start pt-[16px] px-[17px] justify-between mb-[36px]'>
                <IconButton
                  onPress={() => setPreviewStep(1)}
                  className='mr-[30px] w-[40px] justify-center'>
                  <ArrowIcon color='white' width={30} height={30} />
                </IconButton>
                <View className='flex-1 rounded-xl overflow-hidden border border-blue-2'>
                  <FastImage
                    className='w-full h-full'
                    source={{ uri, priority: FastImage.priority.normal }}
                    resizeMode={FastImage.resizeMode.cover}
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
            </View>
          )}
        </View>
        {isVideo && (
          <View className='flex-row items-center justify-between bg-black-10 py-[10px] px-4'>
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
                if (isEnded && videoPlayerRef.current) {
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
        <ScrollView
          showsHorizontalScrollIndicator={false}
          className='max-h-[224px] px-4 mt-2 pb-5'>
          <View className='mb-3'>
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
                          <View>
                            <Text className='text-gray-21 font-inter font-normal text-[10px] mb-[4px]'>
                              {i}s
                            </Text>
                          </View>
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
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className='mt-2'>
              <View className='flex-col'>
                {reel.content.texts &&
                  reel.content.texts.length > 0 &&
                  reel.content.texts.map((text, index) => (
                    <TextReelLine
                      key={index}
                      text={text}
                      index={index}
                      widthLine={text.duration ? text.duration * 40 : 400}
                      handleChangeText={handleChangeText}
                      reel={reel}
                      setReel={setReel}
                    />
                  ))}
                {reel.content.stickers &&
                  reel.content.stickers.length > 0 &&
                  reel.content.stickers.map((stiker, index) => (
                    <StickersReelLine
                      key={index}
                      stiker={stiker}
                      index={index}
                      widthLine={stiker.duration ? stiker.duration * 40 : 400}
                      handleChangeStiker={handleChangeSticker}
                      reel={reel}
                      setReel={setReel}
                    />
                  ))}
                {reel.music && (
                  <WaveformView
                    waveformData={reel.music.waveform}
                    duration={reel.music.duration}
                    albumImage={reel.music.fileAlbumImage}
                    height={20}
                    audioUrl={reel.music.uri}
                    widthLine={duration ? duration * 40 : 400}
                  />
                )}
                {isVideo && (
                  <View className='flex-row'>
                    {thumbnails.map((uri, index) => (
                      <FastImage
                        key={index}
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
                  </View>
                )}
              </View>
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    );
  }

  useEffect(() => {
    let isMounted = true;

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

  useEffect(() => {
    if (reel && reel.content.texts) {
      setReel((prev: any) => {
        if (!prev) return prev;

        const updatedTexts = prev.content.texts.map((text: ReelTextsData) => {
          if (
            text.duration === undefined ||
            text.duration === null ||
            text.duration === 0
          ) {
            return {
              ...text,
              duration: duration ?? 10000
            };
          }
          return text;
        });

        return {
          ...prev,
          content: {
            ...prev.content,
            texts: updatedTexts
          }
        };
      });
    }

    if (reel && reel.content.stickers) {
      setReel((prev: any) => {
        if (!prev) return prev;

        const updatedStickers = prev.content.stickers.map(
          (sticker: ReelTextsData) => {
            if (
              sticker.duration === undefined ||
              sticker.duration === null ||
              sticker.duration === 0
            ) {
              return {
                ...sticker,
                duration: duration ?? 10000
              };
            }
            return sticker;
          }
        );

        return {
          ...prev,
          content: {
            ...prev.content,
            stickers: updatedStickers
          }
        };
      });
    }
  }, [duration]);

  console.log('reel: ' + JSON.stringify(reel, null, 2));
  console.log('duration: ' + JSON.stringify(duration, null, 2));

  return (
    <View className='flex-1'>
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
    </View>
  );
}

export default EditPreviewReel;
