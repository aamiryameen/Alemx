import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import type { RootStackScreenProps } from 'types/navigation';
import NotificationIcon from 'assets/svgs/notification.svg';


function HomeHeader() {
  const user = useUser(state => state.user);
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  function handleAvatarPress() {
    navigation.navigate('MyProfile', {
      screen: 'Profile',
    });
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className='flex-row items-center mx-5 my-3'
    >
      <TouchableOpacity className='flex-1 flex-row items-center' onPress={handleAvatarPress}>
        <Avatar
          source={{ uri: user?.profile_photo }}
          circleType='default'
        />
        <TextPrimary className='text-xl font-sf-regular ml-3'>
          {user?.username ?? 'Username'}
        </TextPrimary>
      </TouchableOpacity>
      <IconButton className='w-12 h-12 bg-dm-primary'>
        <NotificationIcon />
      </IconButton>
    </SafeAreaView>
  );
}

export default HomeHeader;
