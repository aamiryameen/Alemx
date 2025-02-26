import React from 'react';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import Modal from 'react-native-modal';
import { BlurView } from '@react-native-community/blur';
import FastImage from 'react-native-fast-image';
import UserAvatar from 'components/avatar/user';
import ArrowIcon from 'assets/svgs/arrow-right.svg';
import CloseIcon from 'assets/svgs/close.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import IconButton from 'components/icon-button';
import Video from 'react-native-video';

function ViewMediaPopup({
  isOpen,
  setIsOpen,
  media
}: {
  isOpen: boolean;
  setIsOpen: () => void;
  media: string;
}) {
  const isVideo = (item: string) => {
    const isVideoMimeType = item ? item.startsWith('video') : false;

    const isVideoExtension = item
      ? ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv'].some(ext =>
          item.endsWith(ext)
        )
      : false;

    return isVideoMimeType || isVideoExtension;
  };

  return (
    <Modal
      isVisible={isOpen}
      onBackdropPress={setIsOpen}
      onBackButtonPress={setIsOpen}
      backdropOpacity={1}
      animationIn='fadeIn'
      animationOut='fadeOut'
      customBackdrop={
        <Pressable
          style={{
            flex: 1,
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0
          }}
          onPress={setIsOpen}>
          <BlurView
            style={{
              flex: 1
            }}
            blurType='dark'
            blurAmount={25}
            reducedTransparencyFallbackColor='black'
          />
        </Pressable>
      }>
      <View className='flex-1 justify-center items-center'>
        <View className='w-full h-[538px] relative'>
          {isVideo(media) ? (
            <Video
              source={{ uri: media }}
              style={{
                width: '100%',
                height: '100%'
              }}
              resizeMode='cover'
              repeat
              controls={false}
              className='rounded-2xl overflow-hidden'
              volume={0}
            />
          ) : (
            <FastImage
              className='w-full object-contain rounded-2xl h-full'
              source={{
                uri: media,
                priority: FastImage.priority.normal
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
          )}

          <IconButton
            className='absolute top-3 right-3 w-6 h-6 rounded-full bg-gray-5'
            onPress={setIsOpen}>
            <CloseIcon />
          </IconButton>
        </View>
        <View className='mt-5 flex-row items-center justify-between w-full'>
          <View className='flex-row items-center'>
            <View className='relative w-[40px] h-[40px] mr-2'>
              <UserAvatar
                category={'GRAY'}
                className='w-10 h-10'
                source={{
                  uri: 'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg'
                }}
              />
              <View
                className={`w-[10px] h-[10px] absolute bottom-0 right-0 min-w-[10px] min-h-[10px] rounded-full ${
                  true ? 'bg-green-1' : 'bg-gray-4'
                }`}
              />
            </View>
            <View>
              <Text className='font-inter text-sm font-light text-lm-primary'>
                Annette Black
              </Text>
            </View>
          </View>
          <TouchableOpacity className='flex-row items-center'>
            <Text className='font-inter text-xs font-normal text-gray-19 mr-2'>
              View profile
            </Text>
            <ArrowIcon color='#717171' />
          </TouchableOpacity>
        </View>
        <View
          className='flex-row items-start w-full mt-6'
          style={{
            gap: 46
          }}>
          <View>
            <Text className='font-inter text-xs font-normal text-gray-1'>
              Purchase date
            </Text>
            <Text className='font-inter text-base font-medium text-lm-primary'>
              01.01.2024
            </Text>
          </View>
          <View>
            <Text className='font-inter text-xs font-normal text-gray-1'>
              Price
            </Text>
            <Text className='font-inter text-base font-medium text-lm-primary'>
              $10
            </Text>
          </View>
        </View>
        <View className='w-full mt-6'>
          <TouchableOpacity className='flex-row items-center w-[78px]'>
            <TrashIcon color='#717171' />
            <Text className='font-inter text-xs font-normal text-lm-primary ml-2'>
              Remove
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default ViewMediaPopup;
