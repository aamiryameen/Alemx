import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import QRIcon from '../../../assets/svgs/qr.svg';
import NotificationIcon from '../../../assets/svgs/notification.svg';


function WalletHeader() {
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className='flex-row items-center mx-5 my-3'
    >
      <Avatar source={require('../../../assets/images/avatard.webp')} />
      <Title className='flex-1 ml-3 top-1'>
        Wallet
      </Title>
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
