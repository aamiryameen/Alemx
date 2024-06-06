import React from 'react';
import { useAccount } from 'wagmi';
import { View } from 'react-native';

import Caption from 'components/typography/caption';
import { ALEMX_SYMBOL } from 'lib/constants/alemx-symbol';
import LoadingIndicator from 'components/loading-indicator';
import TextPrimary from 'components/typography/text-primary';
import useWalletBalance from 'services/wallet/use-wallet-balance';


function BalanceWidget() {
  const { data, isLoading } = useWalletBalance();
  const { isConnected } = useAccount();

  const balanceData = data?.data?.[0];
  const balance = isConnected ? (balanceData?.funding_balance?.available_balance ?? 0) : 0;
  const symbol = balanceData?.asset_symbol ?? ALEMX_SYMBOL;

  return (
    <View className='flex-1 justify-center'>
      <Caption className='text-txt-dm-primary'>
        Total Balance
      </Caption>
      {isLoading && (
        <View className='justify-center w-32 h-6'>
          <LoadingIndicator size={20} />
        </View>
      )}
      {((balanceData && !isLoading) || !isConnected) && (
        <TextPrimary className='text-xl mb-4 mt-1'>
          {balance} {symbol}
        </TextPrimary>
      )}
      {/* <Caption className='text-xs text-secondary'>
        $102.10 • 1.2%
      </Caption> */}
      {/* <View className='absolute top-0 left-0 bottom-0 right-0 overflow-hidden'>
        <StyledBlurView
          className='absolute top-0 left-0 bottom-0 right-0'
          blurType='light'
          blurAmount={4}
          reducedTransparencyFallbackColor={COLORS.primaryBg}
          overlayColor={"#00000000"} 
        />
      </View> */}
    </View>
  );
}

export default BalanceWidget;
