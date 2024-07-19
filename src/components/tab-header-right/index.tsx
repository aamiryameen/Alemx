import React from 'react';
import { useNavigation } from '@react-navigation/native';

import useUser from 'store/user';
import useSoon from 'hooks/useSoon';
import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import AvailableSoon from 'components/available-soon';
import type { RootStackScreenProps } from 'types/navigation';
import SearchIcon from 'assets/svgs/search.svg';
import NotificationIcon from 'assets/svgs/notification.svg';


function TabHeaderRight() {
  const user = useUser(state => state.user);
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  
  const [showSoonMessage, showAlert] = useSoon();

  function handleAvatarPress() {
    navigation.navigate('MyProfile', {
      screen: 'Profile',
    });
  }

  function handleSearchPress() {
    navigation.navigate('UsersSearch');
  }

  return (
    <>
      <IconButton onPress={handleSearchPress}>
        <SearchIcon />
      </IconButton>
      <IconButton
        className='mx-3.5'
        onPress={showAlert}
      >
        <NotificationIcon />
      </IconButton>
      <IconButton onPress={handleAvatarPress}>
        <Avatar
          source={{ uri: user?.profile_photo }}
          circleType='default'
        />
      </IconButton>
      <AvailableSoon
        show={showSoonMessage}
        positionFrom={{ top: -40 }}
        positionTo={{ top: 0 }}
      />
    </>
  );
}

export default TabHeaderRight;
