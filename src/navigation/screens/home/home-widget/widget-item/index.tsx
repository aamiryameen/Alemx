import React from 'react';
import { View } from 'react-native';

import { COLORS } from 'lib/colors';
import Caption from 'components/typography/caption';
import StyledBlurView from 'components/styled/blur-view';
import StyledFastImage from 'components/styled/fast-image';


function HomeWidgetItem() {
  return (
    <View className='mb-3 pb-1 border-b relative border-b-brdr-primary-dm'>
      <View className='flex-row items-center relative'>
        <StyledFastImage
          className='w-6 h-6'
          source={require('../../../../../../assets/images/starbucks.png')}
        />
        <View className='ml-2'>
          <Caption>
            Starbucks
          </Caption>
          <Caption className='text-txt-dm-primary text-sm font-sf-medium'>
            -$17.00
          </Caption>
        </View>
      </View>
      <View className='absolute top-0 left-0 bottom-0 right-0 overflow-hidden'>
        <StyledBlurView
          className='absolute top-0 left-0 bottom-0 right-0'
          blurType='light'
          blurAmount={10}
          reducedTransparencyFallbackColor={COLORS.primaryBg}
          overlayColor={"#00000000"} 
        />
      </View>
    </View>
  );
}

export default HomeWidgetItem;
