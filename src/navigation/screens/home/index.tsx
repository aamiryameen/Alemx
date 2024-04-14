import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeWidget from './home-widget';
import AttentionButton from 'components/attention-button';
import ChatIcon from '../../../../assets/svgs/chat.svg';
import WalletIcon from '../../../../assets/svgs/wallet.svg';


function HomeScreen() {
  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      <ScrollView className='flex-1 p-5'>
        <View className='flex-row mb-5'>
          <HomeWidget
            Icon={WalletIcon}
            title='Payment'
            className='mr-2'
          />
          <HomeWidget
            Icon={ChatIcon}
            title='Exchange'
            className='ml-2'
          />
        </View>
        <View className='flex-row mb-5'>
          <HomeWidget
            Icon={WalletIcon}
            title='Wallet'
            className='mr-2'
          />
          <HomeWidget
            Icon={ChatIcon}
            title='Messenger'
            className='ml-2'
          />
        </View>
        <AttentionButton />
      </ScrollView>
    </SafeAreaView>
  );
}

export default HomeScreen;
