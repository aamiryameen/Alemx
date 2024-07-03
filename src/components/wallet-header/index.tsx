import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import type { RootStackScreenProps } from 'types/navigation';
import QRIcon from 'assets/svgs/qr.svg';
import NotificationIcon from 'assets/svgs/notification.svg';


function WalletHeader() {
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
        <Title className='flex-1 ml-3 top-1'>
          Wallet
        </Title>
      </TouchableOpacity>
      <View className='flex-row items-center'>
        <IconButton className='w-12 h-12 bg-dm-primary mr-3'>
          <QRIcon />
        </IconButton>
        <IconButton className='w-12 h-12 bg-dm-primary'>
          <NotificationIcon />
        </IconButton>
      </View>
    </SafeAreaView>
  );
}

export default WalletHeader;
