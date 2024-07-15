import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import useSoon from 'hooks/useSoon';
import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import AvailableSoon from 'components/available-soon';
import TextPrimary from 'components/typography/text-primary';
import { HOME_HEADER_HEIGHT } from 'lib/constants/home-utils';
import type { RootStackScreenProps } from 'types/navigation';
import NotificationIcon from 'assets/svgs/notification.svg';


function HomeHeader() {
  const user = useUser(state => state.user);
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const [showSoonMessage, showAlert] = useSoon();

  function handleAvatarPress() {
    navigation.navigate('MyProfile', {
      screen: 'Profile',
    });
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className='flex-row items-center mx-5'
      style={{ height: HOME_HEADER_HEIGHT }}
    >
      <TouchableOpacity className='flex-1 flex-row items-center' onPress={handleAvatarPress}>
        <Avatar
          source={{ uri: user?.profile_photo }}
          circleType='default'
        />
        <TextPrimary className='text-xl font-int-regular ml-3'>
          {user?.username ?? 'Username'}
        </TextPrimary>
      </TouchableOpacity>
      <IconButton
        onPress={showAlert}
        className='w-12 h-12 bg-dm-primary'
      >
        <NotificationIcon />
      </IconButton>
      <AvailableSoon
        show={showSoonMessage}
        positionFrom={{ top: -40 }}
        positionTo={{ top: 10 }}
      />
    </SafeAreaView>
  );
}

export default HomeHeader;
