import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Dimensions, Image, Text, TouchableOpacity, View } from 'react-native';
import Video from 'react-native-video';
import ReanimatedCarousel from 'react-native-reanimated-carousel';

import { PostData } from 'types/services/posts';

import ImageWithFilters from 'components/photo-filters';

import { IS_ANDROID } from 'lib/constants/platform';

import { MediaFile } from 'navigation/screens/add-post';

import DocumentIcon from 'assets/svgs/document.svg';
import { useNavigation } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';

const SimplePost = ({ item }: { item: PostData }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeFreeSlide, setActiveFreeSlide] = useState<number>(0);
  const [activePaidSlide, setActivePaidSlide] = useState<number>(0);
  const quantity = 80;
  const { width } = Dimensions.get('window');
  const itemWidth = width * 0.875;
  const truncatedText =
    item?.caption?.length > quantity
      ? item?.caption.substring(0, quantity) + '...'
      : item?.caption;
  const isBuy = false;
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const isVideo = (item: string) => {
    const isVideoExtension = item
      ? ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv'].some(ext =>
          item.endsWith(ext)
        )
      : false;

    return isVideoExtension;
  };

  const renderItem = ({ item }: { item: PostData['post_images'][0] }) => {
    const filters = parseFilters(item.images.filters);
    const photo: MediaFile = {
      id: item.id.toString(),
      uri: item.images.image_url,
      brightness: filters.brightness,
      contrast: filters.contrast,
      saturation: filters.saturation,
      sharpness: filters.sharpness,
      rotation: filters.rotation,
      colorHue: filters.colorHue,
      height: 0,
      width: 0
    };

    return (
      <View
        className={`${
          IS_ANDROID ? 'ml-[0px] mr-[53px]' : 'ml-[27px] mr-[32px]'
        } min-h-[236px] rounded-full`}>
        {isVideo(item.images.image_url) ? (
          <Video
            source={{ uri: item.images.image_url }}
            style={{
              width: itemWidth,
              height: '100%'
            }}
            resizeMode='cover'
            repeat
            controls={false}
            className='rounded-2xl overflow-hidden'
            volume={0}
          />
        ) : (
          <ImageWithFilters
            photo={photo}
            brightness={filters.brightness}
            contrast={filters.contrast}
            saturation={filters.saturation}
            sharpness={filters.sharpness}
            rotation={filters.rotation}
            colorHue={filters.colorHue}
            height={236}
            minHeight={236}
          />
        )}
      </View>
    );
  };

  const renderBlurItem = ({ item }: { item: PostData['post_images'][0] }) => {
    return (
      <View
        className={`${
          IS_ANDROID ? 'ml-[0px] mr-[53px]' : 'ml-[27px] mr-[32px]'
        } min-h-[236px] rounded-full relative`}>
        {isVideo(item.images.image_url) ? (
          <Image
            source={require('assets/images/pause-video.webp')}
            className={`h-[236px] rounded-2xl`}
            resizeMode='cover'
            style={{
              width: itemWidth
            }}
            blurRadius={8}
          />
        ) : (
          <Image
            source={{ uri: item.images.image_url }}
            style={{
              width: itemWidth
            }}
            className={`h-[236px] rounded-2xl`}
            resizeMode='cover'
            blurRadius={50}
          />
        )}
      </View>
    );
  };

  const isMedia = (url: string) => {
    const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
    const videoExtensions = /\.(mp4|mov|avi|wmv|flv|mkv|webm|ogg)$/i;

    return imageExtensions.test(url) || videoExtensions.test(url);
    // const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp)$/i;
    // return imageExtensions.test(url);
  };

  const isFile = (url: string) => {
    const fileExtensions = /\.(pdf|docx|xlsx|txt)$/i;
    return fileExtensions.test(url);
  };

  const parseFilters = (filterString: string | null) => {
    if (!filterString) {
      return {
        brightness: 1,
        contrast: 1,
        saturation: 1,
        sharpness: 0,
        rotation: 0,
        colorHue: 0
      };
    }

    try {
      const validJsonString = filterString.replace(/'/g, '"');
      const filters = JSON.parse(validJsonString);

      return {
        brightness: filters.brightness ?? 1,
        contrast: filters.contrast ?? 1,
        saturation: filters.saturation ?? 1,
        sharpness: filters.sharpness ?? 0,
        rotation: filters.rotation ?? 0,
        colorHue: filters.colorHue ?? 0
      };
    } catch (error) {
      console.error('Failed to parse filters:', filterString, error);
      return {
        brightness: 1,
        contrast: 1,
        saturation: 1,
        sharpness: 0,
        rotation: 0,
        colorHue: 0
      };
    }
  };

  const freeImages = item.post_images.filter(
    image =>
      !image.images.is_paid &&
      image?.images?.payment_data?.price === null &&
      isMedia(image.images.image_url)
  );

  return (
    <TouchableOpacity
      className='relative py-4 pb-5 bg-dm-primary border border-brdr-primary-dm rounded-2xl overflow-hidden my-2'
      onPress={() => navigation.navigate('AddAdv', { postId: item.id })}>
      <TouchableOpacity
        onPress={() => setIsExpanded(!isExpanded)}
        disabled={item.caption.length <= quantity}
        className={` px-3 ${item.caption && (IS_ANDROID ? 'mb-3' : 'mb-5')}`}>
        <Text className='items-center font-inter text-sm font-normal text-txt-dm-primary'>
          {isExpanded || item.caption.length <= quantity
            ? item.caption
            : truncatedText}
          {item.caption.length > quantity && (
            <Text className='items-center font-inter text-sm font-normal text-blue-4 whitespace-nowrap'>
              {isExpanded ? ' Hide Text' : ' Read More'}
            </Text>
          )}
        </Text>
      </TouchableOpacity>
      <View
        style={{
          minHeight:
            item.post_images.filter(
              image =>
                !image.images.is_paid &&
                image?.images?.payment_data?.price === null
            ).length > 0
              ? 236
              : 'auto'
        }}>
        <View
          className={`flex-1 relative overflow-hidden rounded-2xl ${
            IS_ANDROID ? 'mx-[10px]' : 'ml-[-15px]'
          }`}>
          {freeImages.length > 0 && (
            <ReanimatedCarousel
              data={freeImages}
              renderItem={renderItem}
              width={width}
              height={236}
              onSnapToItem={index => setActiveFreeSlide(index)}
              scrollAnimationDuration={250}
              loop={false}
            />
          )}
          {freeImages.length > 1 && (
            <View
              className={`w-[50px] h-[30px] bg-dm-secondary border border-blue-5 rounded-3xl absolute top-[14px] ${
                IS_ANDROID ? 'left-[14px]' : 'left-[43px]'
              } justify-center items-center`}>
              <Text className='text-sm font-bold text-txt-dm-primary pb-[3px]'>
                {activeFreeSlide + 1}/{freeImages.length}
              </Text>
            </View>
          )}
        </View>
      </View>
      <View className='flex flex-col ml-0 mt-[-10px]'>
        {item.post_images
          .filter(
            image =>
              !image.images.is_paid &&
              image?.images?.payment_data?.price === null &&
              isFile(image.images.image_url)
          )
          .map((image, index) => (
            <View key={index} className='flex flex-row items-center mt-6 ml-4'>
              <DocumentIcon />
              <View className='ml-3'>
                <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                  {`${
                    image.images.image_url.split('/').pop()?.split('.')[0]
                  }.${image.images.image_url.split('.').pop()}` ||
                    'Unknown File'}
                </Text>
                <Text className='font-inter text-xs font-normal text-gray-6 mt-1'>
                  {`${image.images.image_url
                    .split('.')
                    .pop()
                    ?.toUpperCase()} File`}
                </Text>
              </View>
            </View>
          ))}
      </View>
      <View>
        <TouchableOpacity disabled={isBuy}>
          {item.paid_caption && (
            <View className='px-4'>
              {isBuy ? (
                <Text className='text-sm font-bold text-txt-dm-primary mt-3'>
                  {item.paid_caption}
                </Text>
              ) : (
                <Image
                  source={require('assets/images/paidText.png')}
                  className='w-full h-[50px] mt-3'
                />
              )}
            </View>
          )}
        </TouchableOpacity>
      </View>
      <View>
        <TouchableOpacity
          disabled={isBuy}
          activeOpacity={1}
          style={{
            minHeight:
              item.post_images.filter(
                image =>
                  image.images.is_paid &&
                  image?.images.payment_data?.price !== null
              ).length > 0
                ? 236
                : 0
          }}>
          <View
            className={`flex-1 relative overflow-hidden rounded-2xl ${
              IS_ANDROID ? 'mx-[10px]' : 'ml-[-15px]'
            }`}>
            {item.post_images.filter(
              image =>
                image.images.is_paid &&
                image?.images.payment_data?.price !== null
            ).length > 0 && (
              <ReanimatedCarousel
                data={item.post_images
                  .filter(
                    image =>
                      image.images.is_paid &&
                      image?.images.payment_data?.price !== null &&
                      isMedia(image.images.image_url)
                  )
                  .map(image => image)}
                renderItem={renderBlurItem}
                width={width}
                height={236}
                onSnapToItem={index => setActivePaidSlide(index)}
                scrollAnimationDuration={250}
                loop={false}
                style={{
                  zIndex: -10,
                  marginTop: 20
                }}
              />
            )}
          </View>
        </TouchableOpacity>
      </View>
      {isBuy ? (
        <View className='flex flex-col ml-0'>
          {item.post_images
            .filter(
              image =>
                image.images.is_paid &&
                image?.images.payment_data?.price !== null &&
                isFile(image.images.image_url)
            )
            .map((image, index) => (
              <View key={index} className='flex flex-col mt-6 ml-4'>
                <DocumentIcon />
                <View className='ml-3'>
                  <Text className='font-inter text-sm font-normal text-txt-dm-primary'>
                    {`${
                      image.images.image_url.split('/').pop()?.split('.')[0]
                    }.${image.images.image_url.split('.').pop()}` ||
                      'Unknown File'}
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-6 mt-1'>
                    {`${image.images.image_url
                      .split('.')
                      .pop()
                      ?.toUpperCase()} File`}
                  </Text>
                </View>
              </View>
            ))}
        </View>
      ) : (
        <View className='flex flex-row items-center ml-0'>
          {item.post_images
            .filter(
              image =>
                image.images.is_paid &&
                image?.images.payment_data?.price !== null &&
                isFile(image.images.image_url)
            )
            .map((_, index) => (
              <TouchableOpacity
                className='flex flex-row items-center mt-2 ml-2'
                key={index}>
                <Image
                  source={require('assets/images/paid-file.png')}
                  className='w-[47px] h-[47px]'
                />
                <Image
                  source={require('assets/images/paid-text.png')}
                  className='w-[128px] h-[47px]'
                />
              </TouchableOpacity>
            ))}
        </View>
      )}
      {item?.hashtags?.length > 0 && (
        <View className='flex-row items-center flex-wrap mx-4 mt-5'>
          {item?.hashtags?.map((hashtag, index) => (
            <View className='flex flex-row y-[5.5px] px-[12px] pr-[8px] bg-blue-2 mr-2 rounded h-7 items-center mt-2'>
              <Text
                key={index}
                className='mr-1 text-sm font-inter font-normal text-lm-primary'>
                #{hashtag}
              </Text>
            </View>
          ))}
        </View>
      )}
    </TouchableOpacity>
  );
};

export default SimplePost;
