import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TabHeaderRight from 'components/tab-header-right';


function WalletHeader() {
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className='flex-row items-center mx-5 h-[72px]'
    >
      <View className='flex-row items-center'>
        <Text className='flex-1 text-xl font-int-regular text-white'>
          Wallet
        </Text>
        <TabHeaderRight />
      </View>
    </SafeAreaView>
  );
}

export default WalletHeader;
