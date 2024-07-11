import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import useSoon from 'hooks/useSoon';
import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import AvailableSoon from 'components/available-soon';
import type { RootStackScreenProps } from 'types/navigation';
import NotificationIcon from 'assets/svgs/notification.svg';


function WalletHeader() {
  const user = useUser(state => state.user);
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  
  const [showSoonMessage, setShowSoonMessage] = useSoon();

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
        <Title className='flex-1 ml-3 top-1'>
          Wallet
        </Title>
      </TouchableOpacity>
      <IconButton
        className='w-12 h-12 bg-dm-primary'
        onPress={() => setShowSoonMessage(true)}
      >
        <NotificationIcon />
      </IconButton>
      <AvailableSoon
        show={showSoonMessage}
        positionFrom={{ top: -40 }}
        positionTo={{ top: 0 }}
      />
    </SafeAreaView>
  );
}

export default WalletHeader;
