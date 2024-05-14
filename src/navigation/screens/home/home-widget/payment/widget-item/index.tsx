import React from 'react';
import { View } from 'react-native';
import { Source } from 'react-native-fast-image';

import Caption from 'components/typography/caption';
import StyledFastImage from 'components/styled/fast-image';


interface Props {
  source: Source
  title: string;
  amount: string;
  index: number;
}

function PaymentWidgetItem({ source, title, amount, index }: Props) {
  return (
    <View className={`mb-3 pb-1 relative ${index === 0 && 'border-b border-b-brdr-primary-dm'}`}>
      <View className='flex-row items-center relative'>
        <StyledFastImage
          className='w-6 h-6'
          source={source}
        />
        <View className='ml-2'>
          <Caption className='text-txt-dm-primary'>
            {title}
          </Caption>
          <Caption className='text-txt-dm-primary text-sm font-sf-medium'>
            {amount}
          </Caption>
        </View>
      </View>
      {/* <View className='absolute top-0 left-0 bottom-0 right-0 overflow-hidden'>
        <StyledBlurView
          className='absolute top-0 left-0 bottom-0 right-0'
          blurType='light'
          blurAmount={2}
          reducedTransparencyFallbackColor={COLORS.primaryBg}
          overlayColor={"#00000000"} 
        />
      </View> */}
    </View>
  );
}

export default PaymentWidgetItem;
