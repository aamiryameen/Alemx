import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import IconButton from 'components/icon-button';
import BaseSkeleton from 'components/base-skeleton';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import useProfileById from 'services/user/use-profile-by-id';
import type { RootStackScreenProps } from 'types/navigation';
import ArrowIcon from 'assets/svgs/arrow-left-sec.svg';


interface Props {
  userId: string;
}

function MessagesScreenHeader({ userId }: Props) {
  const { data, isLoading, error } = useProfileById({
    id: userId,
  });

  const avatarUrl = data?.profile_photo;

  // @ts-ignore
  const userDeleted = error?.response?.data?.error == 'UserNotFound'

  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  function handleBack() {
    navigation.goBack();
  }

  function handleProfilePress() {
    navigation.navigate('PublicProfile', {
      screen: 'Profile',
      params: {
        id: userId,
      },
    });
  }

  return (
    <View className='flex-row items-center bg-primary-bg p-4'>
      <IconButton onPress={handleBack}>
        <ArrowIcon />
      </IconButton>
      <TouchableOpacity
        activeOpacity={0.5}
        onPress={handleProfilePress}
        className='relative ml-3'
      >
        {!isLoading && (
          <StyledFastImage
            className='w-10 h-10 rounded-full'
            source={(avatarUrl && !userDeleted) ? { uri: avatarUrl } : require('assets/images/avatard.webp')}
          />
        )}
        {/* {isLoading && (
          <BaseSkeleton
            className='w-10 h-10 rounded-full'
            radius='round'
          />
        )} */}
        {/* <View
          className={`w-2.5 h-2.5 rounded-full absolute right-0.5 bottom-0 ${isOnline ? 'bg-green' : 'bg-txt-lm-tertiary'}`}
        /> */}
      </TouchableOpacity>
      <View className='flex-1 ml-2'>
        <TouchableOpacity
          activeOpacity={0.5}
          disabled={isLoading}
          onPress={handleProfilePress}
        >
          {!isLoading && (
            <TextPrimary numberOfLines={1}>
              {userDeleted ? 'Alemx User' : data?.nickname}
            </TextPrimary>
          )}
          {isLoading && (
            <View className='mb-2 top-[3px]'>
              <BaseSkeleton
                className='w-24 h-4'
              />
            </View>
          )}
        </TouchableOpacity>
        {/* {!isLoading && !userDeleted && (
          <TextSecondary className='text-xs'>
            {isOnline ? 'online' : !!timestamp ? getFormattedRecentChatDate(timestamp) : 'Last online: Recently'}
          </TextSecondary>
        )}
        {isLoading && (
          <View className='h-2.5 top-1'>
            <BaseSkeleton className='w-20' />
          </View>
        )} */}
      </View>
    </View>
  );
}

export default MessagesScreenHeader;
