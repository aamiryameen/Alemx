import React, { memo } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import HomeWidget from '../home-widget';
import BalanceWidget from '../home-widget/balance';
import type { TabsScreenProps } from 'types/navigation';
import SandClockIcon from 'assets/svgs/sand-clock.svg';


function HomeWidgets() {
  const navigation = useNavigation<TabsScreenProps<'HomeStack'>['navigation']>();

  function handleWalletPress() {
    navigation.navigate('WalletStack', {
      screen: 'Wallet',
    });
  }

  return (
    <>
      <View className='flex-1 relative my-5'>
        <HomeWidget
          Icon={SandClockIcon}
          title='Balance'
          className='mr-1'
          onPress={handleWalletPress}
        >
          <BalanceWidget />
        </HomeWidget>
        {/* <View className='flex-1 flex-row px-3'>
          <HomeWidget
            Icon={WalletIcon}
            title='Payment'
            className='mr-1'
          >
            <PaymentWidgetItems />
          </HomeWidget>
          <HomeWidget
            Icon={ChatIcon}
            title='Exchange'
            className='ml-1'
          >
            <ExchangeWidget />
          </HomeWidget>
        </View> */}
        {/* <View className='flex-row flex-1 mt-2.5 px-3'>
          <HomeWidget
            Icon={WalletIcon}
            title='Wallet'
            className='mr-1'
            onPress={handleWalletPress}
          >
            <BalanceWidget />
          </HomeWidget>
          <HomeWidget
            Icon={ChatIcon}
            title='Messenger'
            className='ml-1'
          >
            <MessengerWidget />
          </HomeWidget>
        </View> */}
        {/* <View className='absolute top-0 left-0 right-0 bottom-0 items-center justify-center'>
          <HomeQR />
        </View> */}
      </View>
    </>  
  );
}


export default memo(HomeWidgets);
