import React from 'react';
import { useNavigation } from '@react-navigation/native';

import useUser from 'store/user';
import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import type { RootStackScreenProps } from 'types/navigation';
import SearchIcon from 'assets/svgs/search.svg';
import NotificationIcon from 'assets/svgs/notification.svg';


function TabHeaderRight() {
  const user = useUser(state => state.user);
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  
  function handleAvatarPress() {
    navigation.navigate('MyProfile', {
      screen: 'Profile',
    });
  }

  function handleSearchPress() {
    navigation.navigate('UsersSearch');
  }

  function handleNotificationPress() {
    navigation.navigate('Notifications')
  }

  return (
    <>
      <IconButton onPress={handleSearchPress}>
        <SearchIcon />
      </IconButton>
      <IconButton
        className='mx-3.5'
        onPress={handleNotificationPress}
      >
        <NotificationIcon />
      </IconButton>
      <IconButton onPress={handleAvatarPress}>
        <Avatar
          source={{ uri: user?.profile_photo }}
          circleType='default'
        />
      </IconButton>
    </>
  );
}

export default TabHeaderRight;
