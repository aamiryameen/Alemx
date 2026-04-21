import { useEffect, useState } from 'react';

import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { launchImageLibrary } from 'react-native-image-picker';

import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';

import { ReelCreateData } from 'navigation/screens/add-reel';

import { generateUniqueId } from 'lib/utils/generateUniqueId';
import { showErrorToast } from 'lib/utils/toast';

import ArrowIcon from 'assets/svgs/arrow-down.svg';

interface ChangeCoverReelProps {
  setIsEditCover: (value: boolean) => void;
  renderReelContent: any;
  thumbnails: string[];
  reel: ReelCreateData;
  isVideo: boolean;
  setReel: (value: any) => void;
}

function ChangeCoverReel({
  setIsEditCover,
  renderReelContent,
  thumbnails,
  reel,
  isVideo,
  setReel
}: ChangeCoverReelProps) {
  const [tempCover, setTempCover] = useState<{
    id: string;
    uri: string;
    height: number;
    width: number;
    fileName: string;
    fileSize: number;
    type: string;
  } | null>(null);

  async function openGallery() {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        selectionLimit: 1
      });

      if (result.assets && result.assets.length > 0) {
        const selectedMedia = result.assets[0];
        if (!selectedMedia) return;

        const contentData = {
          id: generateUniqueId(),
          uri: selectedMedia.uri ?? '',
          height: selectedMedia.height ?? 0,
          width: selectedMedia.width ?? 0,
          fileName: selectedMedia.fileName ?? '',
          fileSize: selectedMedia.fileSize ?? 0,
          type: selectedMedia.type ?? ''
        };

        setTempCover(contentData);
      }
    } catch (error) {
      console.error('Error opening gallery:', error);
      showErrorToast('Failed to open gallery.');
    }
  }

  function handlePressCover(url: string) {
    const contentData = {
      id: generateUniqueId(),
      uri: url,
      height: 1280,
      width: 720,
      fileName: generateUniqueId(),
      fileSize: 0,
      type: 'image/jpeg'
    };

    setTempCover(contentData);
  }

  function handleSaveCover() {
    if (tempCover) {
      setReel({
        ...reel,
        cover: tempCover
      });
      setIsEditCover(false);
    }
  }

  useEffect(() => {
    if (reel.cover) {
      setTempCover(reel.cover);
    }
  }, [reel.cover]);

  return (
    <View className='flex-1 flex-col justify-between mb-3 mt-2'>
      <View>
        <View className='flex-row items-center justify-between px-[17px]'>
          <IconButton onPress={() => setIsEditCover(false)}>
            <ArrowIcon
              width={30}
              height={30}
              color='white'
              className='rotate-90'
            />
          </IconButton>
          <TextPrimary
            className='text-xl font-int-regular ml-3 bottom-[1px]'
            numberOfLines={1}
            ellipsizeMode='tail'>
            Change cover
          </TextPrimary>
          <TouchableOpacity>
            <Text
              className='font-inter font-normal text-[17px] text-lm-primary'
              onPress={handleSaveCover}>
              Done
            </Text>
          </TouchableOpacity>
        </View>
        <View className='items-center mt-[45px]'>
          <View className='rounded-xl overflow-hidden'>
            <FastImage
              className='object-cover'
              style={{
                width: 233,
                height: 420
              }}
              source={{
                uri: tempCover?.uri,
                priority: FastImage.priority.normal
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
          </View>
          {isVideo && (
            <Text className='mt-[46px] font-inter font-normal text-[15px] text-gray-22 mx-[100px] text-center'>
              Swipe along the clip to find and set a cover frame.
            </Text>
          )}
        </View>
        <View className='px-4'>
          {isVideo && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              className='max-h-[70px] mt-[36px]'>
              {thumbnails.map((uri, index) => (
                <TouchableOpacity onPress={() => handlePressCover(uri)}>
                  {tempCover?.uri === uri ? (
                    <View
                      className={`py-[2px] px-1 bg-red-8  ${
                        index === 0 && 'rounded-tl-xl rounded-bl-xl'
                      } ${
                        index === thumbnails.length - 1 &&
                        'rounded-tr-xl rounded-br-xl border-r'
                      }`}>
                      <FastImage
                        className={`h-full w-[40px] object-cover border-l border-t border-b ${
                          tempCover.uri === uri &&
                          'border-red-8 rounded-xl border-r border-5'
                        } ${index === 0 && 'rounded-tl-xl rounded-bl-xl'} ${
                          index === thumbnails.length - 1 &&
                          'rounded-tr-xl rounded-br-xl border-r'
                        }`}
                        source={{ uri, priority: FastImage.priority.normal }}
                        resizeMode={FastImage.resizeMode.cover}
                      />
                    </View>
                  ) : (
                    <FastImage
                      className={`h-[70px] w-[40px] object-cover border-l border-dm-primary ${
                        index === 0 && 'rounded-tl-xl rounded-bl-xl'
                      } ${
                        index === thumbnails.length - 1 &&
                        'rounded-tr-xl rounded-br-xl border-r'
                      }`}
                      source={{ uri, priority: FastImage.priority.normal }}
                      resizeMode={FastImage.resizeMode.cover}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>
      </View>
      <TouchableOpacity
        className='py-[10px] bg-gray-2 mt-5 rounded-xl mx-4'
        onPress={openGallery}>
        <Text className='text-center font-inter font-normal text-[15px] text-lm-primary'>
          Choose from gallery
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default ChangeCoverReel;
