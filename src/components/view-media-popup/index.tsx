import React from 'react';

import { Pressable, Text, TouchableOpacity, View, Modal, Image } from 'react-native';
import Video from 'react-native-video';

import UserAvatar from 'components/avatar/user';
import IconButton from 'components/icon-button';

import { isVideo } from 'lib/utils/is-video';

import ArrowIcon from 'assets/svgs/arrow-right.svg';
import CloseIcon from 'assets/svgs/close.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import { User } from 'types/base/User';
import { useNavigation } from '@react-navigation/native';
import useUser from 'store/user';

interface ViewMediaPopupProps {
  isOpen: boolean;
  setIsOpen: () => void;
  media: string;
  isPost: boolean;
  user: User;
}

function ViewMediaPopup({
  isOpen,
  setIsOpen,
  media,
  user,
  isPost
}: ViewMediaPopupProps) {
  const navigation = useNavigation();
  const ownUser = useUser(state => state.user);
  
  console.log('ViewMediaPopup received media URL:', media);
  console.log('ViewMediaPopup URL type:', typeof media);
  console.log('ViewMediaPopup URL length:', media?.length);
  console.log('ViewMediaPopup URL starts with http:', media?.startsWith('http'));

  function handleRedirectToProfile() {
    setIsOpen();

    if (ownUser?.user_id === user?.user_id) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
        params: { sentContactEmail: false }
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user?.user_id
        }
      });
    }
  }

  return (
    <Modal
      visible={isOpen}
      transparent={true}
      animationType="fade"
      onRequestClose={setIsOpen}>
      <Pressable
        style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          justifyContent: 'center',
          // alignItems: 'center'
          paddingTop:10,
          paddingLeft:30
        }}
        onPress={setIsOpen}>
        <View style={{ maxWidth: '90%', alignItems: 'center' }}>
          <View className='w-full h-[538px] relative'>
            {isVideo(media) ? (
              <TouchableOpacity 
                style={{ width: '100%', height: '100%', backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center' }}
                activeOpacity={1}
                onPress={() => {
                  // Video click handler - you can add play/pause logic here if needed
                  console.log('Video area clicked');
                }}
              >
                <Video
                  source={{ uri: media }}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 12,
                    maxHeight: 500,
                    maxWidth: '100%'
                  }}
                  resizeMode='cover'
                  repeat={true}
                  controls={true}
                  paused={false}
                  volume={1.0}
                  rate={1.0}
                  ignoreSilentSwitch="ignore"
                  playInBackground={false}
                  playWhenInactive={false}
                  onError={(error) => {
                    console.log('Video error:', error);
                    console.log('Failed to load video URL:', media);
                  }}
                  onLoad={() => {
                    console.log('Video loaded successfully:', media);
                  }}
                  onLoadStart={() => {
                    console.log('Video loading started:', media);
                  }}
                  // onLoadEnd={() => {
                  //   console.log('Video loading ended:', media);
                  // }}
                  onReadyForDisplay={() => {
                    console.log('Video ready for display:', media);
                  }}
                />
              </TouchableOpacity>
            ) : (
              <View style={{ width: '100%', height: '100%', backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center',}}>
                {media ? (
                  <Image
                    style={{
                      width: '100%',
                      height: '100%',
                      borderRadius: 12
                      
                    }}
                    source={{ uri: media }}
                    resizeMode='contain'
                    onError={(error) => {
                      console.log('Image error:', error);
                      console.log('Failed to load image URL:', media);
                    }}
                    onLoad={() => {
                      console.log('Image loaded successfully:', media);
                    }}
                    onLoadStart={() => {
                      console.log('Image loading started:', media);
                    }}
                    onLoadEnd={() => {
                      console.log('Image loading ended:', media);
                    }}
                  />
                ) : (
                  <View style={{ justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: '#666', fontSize: 16, textAlign: 'center' }}>
                      No image available
                    </Text>
                    <Text style={{ color: '#999', fontSize: 12, textAlign: 'center', marginTop: 8 }}>
                      Media URL: {media || 'null'}
                    </Text>
                  </View>
                )}
              </View>
            )}

            <IconButton
             style={{
              top: '7%', // ✅ vertically centered
              left: '50%', // ✅ horizontally centered
              transform: [{ translateX: -12 }, { translateY: -12 }], // ✅ adjust icon to perfect center
              width: 24, // ✅ explicitly defined size
              height: 24,
            }}
              className='absolute top-3 right-3 w-6 h-6 rounded-full bg-gray-5 items-center justify-center'
              onPress={setIsOpen}>
              <CloseIcon />
            </IconButton>
          </View>
          <View className='mt-5 flex-row items-center justify-between w-full'>
            <View className='flex-row items-center'>
              <UserAvatar
                category={'GRAY'}
                className='w-10 h-10'
                source={{
                  uri: user?.profile_photo
                }}
              />
              <View className='ml-2'>
                <Text className='font-inter text-sm font-light text-lm-primary'>
                  {user?.username}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              className='flex-row items-center'
              onPress={handleRedirectToProfile}>
              <Text className='font-inter text-xs font-normal text-gray-19 mr-2'>
                View profile
              </Text>
              <ArrowIcon color='#717171' />
            </TouchableOpacity>
          </View>
        {!isPost && (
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
        )}
        {!isPost && (
          <View className='w-full mt-6'>
            <TouchableOpacity className='flex-row items-center w-[78px]'>
              <TrashIcon color='#717171' />
              <Text className='font-inter text-xs font-normal text-lm-primary ml-2'>
                Remove
              </Text>
            </TouchableOpacity>
          </View>
        )}
        </View>
      </Pressable>
    </Modal>
  );
}

export default ViewMediaPopup;
