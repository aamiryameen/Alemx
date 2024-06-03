import React from 'react';
import { Text, View } from 'react-native';

import useWalletStore from 'store/wallet';
import LoadingIndicator from 'components/loading-indicator';
import useWalletBalance from 'services/wallet/use-wallet-balance';


function WalletBalance() {
  const { data, isLoading } = useWalletBalance();
  const connected = useWalletStore(state => state.connected);

  const balanceData = data?.data?.[0];
  const balance = connected ? (balanceData?.funding_balance?.available_balance ?? 0) : 0;
  const symbol = balanceData?.asset_symbol ?? 'ALMX';

  return (
    <View className='items-center mt-5'>
      {isLoading && (
        <View className='items-center justify-center w-[200px] h-[60px]'>
          <LoadingIndicator />
        </View>
      )}
      {((data && !isLoading) || !connected) && (
        <Text className='text-[52px] leading-[60px] font-sf-medium text-txt-dm-primary'>
          {balance} {symbol}
        </Text>
      )}
      {/* <View className='flex-row items-center mt-2.5'>
        <PriceUpIcon />
        <TextPrimary className='text-secondary ml-2'>
          $27.42 • 0.56%
        </TextPrimary>
        <TouchableOpacity className='flex-row items-center bg-dm-primary px-2.5 py-1.5 ml-3 rounded-[20px]'>
          <Caption className='font-sf-medium mr-1.5'>
            24H
          </Caption>
          <ArrowDownIcon
            width={12}
            height={12}
            fill={COLORS.gray50}
          />
        </TouchableOpacity>
      </View> */}
    </View>
  );
}

export default WalletBalance;
