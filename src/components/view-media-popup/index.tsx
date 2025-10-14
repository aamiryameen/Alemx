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
          alignItems: 'center'
        }}
        onPress={setIsOpen}>
        <View style={{ flex: 1, width: '100%', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: '100%', flex: 1, position: 'relative' }}>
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
                    borderRadius: 12
                  }}
                  resizeMode='contain'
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
            
            {/* <IconButton
              style={{
                position: 'absolute',
                top: 50,
                right: 20,
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: 'rgba(0, 0, 0, 0.5)',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onPress={setIsOpen}>
              <CloseIcon width={16} height={16} color="white" />
            </IconButton> */}
          </View>
          
          <View style={{ 
            position: 'absolute', 
            bottom: 0, 
            left: 0, 
            right: 0, 
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            paddingHorizontal: 20,
            paddingVertical: 15
          }}>
            <View className='flex-row items-center justify-between w-full'>
              <View className='flex-row items-center'>
                <UserAvatar
                  category={'GRAY'}
                  className='w-10 h-10'
                  source={{
                    uri: user?.profile_photo
                  }}
                />
                <View className='ml-2'>
                  <Text className='font-inter text-sm font-light text-white'>
                    {user?.username}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                className='flex-row items-center'
                onPress={handleRedirectToProfile}>
                <Text className='font-inter text-xs font-normal text-white mr-2'>
                  View profile
                </Text>
                <ArrowIcon color='white' />
              </TouchableOpacity>
            </View>
            {!isPost && (
              <View
                className='flex-row items-start w-full mt-4'
                style={{
                  gap: 46
                }}>
                <View>
                  <Text className='font-inter text-xs font-normal text-gray-300'>
                    Purchase date
                  </Text>
                  <Text className='font-inter text-base font-medium text-white'>
                    01.01.2024
                  </Text>
                </View>
                <View>
                  <Text className='font-inter text-xs font-normal text-gray-300'>
                    Price
                  </Text>
                  <Text className='font-inter text-base font-medium text-white'>
                    $10
                  </Text>
                </View>
              </View>
            )}
            {!isPost && (
              <View className='w-full mt-4'>
                <TouchableOpacity className='flex-row items-center w-[78px]'>
                  <TrashIcon color='white' />
                  <Text className='font-inter text-xs font-normal text-white ml-2'>
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

export default ViewMediaPopup;
