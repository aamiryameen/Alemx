import React from 'react';
import { View } from 'react-native';

import LoadingIndicator from 'components/loading-indicator';
import TextPrimary from 'components/typography/text-primary';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';
import useWalletBalance from 'services/wallet/use-wallet-balance';


function BalanceWidget() {
  const { data, isLoading } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const balanceData = data?.data?.[0];
  const balance = balanceData?.funding_balance?.available_balance ?? 0;
  // const symbol = balanceData?.asset_symbol ?? ALEMX_POINT_SYMBOL;

  return (
    <View className='flex-1 justify-center'>
      <TextPrimary className='text-txt-dm-primary text-center'>
        Total balance
      </TextPrimary>
      <View className='mt-4'>
        {isLoading && (
          <View className='justify-center w-32 h-6'>
            <LoadingIndicator size={20} />
          </View>
        )}
        {balanceData && !isLoading && (
          <TextPrimary className='text-xl font-int-semibold text-center'>
            {balance} seconds
          </TextPrimary>
        )}
      </View>
      {/* <Caption className='text-secondary'>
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
