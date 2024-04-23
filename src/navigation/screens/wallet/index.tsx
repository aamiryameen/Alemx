import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// import WalletUsers from './users';
import WalletBalance from './balance';
import MyWalletAssets from './my-assets';
import WalletActions from './actions';
import MyTransactions from './transactions';


function WalletScreen() {
  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      <ScrollView className='flex-1 pl-3'>
        {/* <WalletUsers /> */}
        <WalletBalance />
        <WalletActions />
        <MyWalletAssets />
        <MyTransactions />
      </ScrollView>
    </SafeAreaView>
  );
}

export default WalletScreen;