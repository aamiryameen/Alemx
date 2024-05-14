import React from 'react';
import { View } from 'react-native';

import Caption from 'components/typography/caption';
import TextPrimary from 'components/typography/text-primary';


function BalanceWidget() {
  return (
    <View className='flex-1 justify-center'>
      <Caption className='text-txt-dm-primary'>
        Total Balance
      </Caption>
      <TextPrimary className='text-xl mb-4 mt-1'>
        0 ALMX
      </TextPrimary>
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
