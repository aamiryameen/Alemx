import React from 'react';
import { View } from 'react-native';
import { Source } from 'react-native-fast-image';

import Avatar from 'components/avatar';
import Caption from 'components/typography/caption';


export type ExchangeItemType = {
  id: string;
  source: Source;
  name: string;
  shortName: string;
  price: string;
  priceChange: string;
};

interface Props {
  item: ExchangeItemType;
  index: number;
}

function ExchangeItem({ item, index }: Props) {
  return (
    <View className={`flex-row mb-3 pb-2 ${index === 0 && 'border-b border-b-brdr-primary-dm'}`}>
      <Avatar source={item.source} className='w-6 h-6' />
      <View className='flex-1 ml-3'>
        <Caption className='text-xs text-txt-dm-primary'>
          {item.name}
        </Caption>
        <Caption className='text-xs font-sf-medium text-txt-dm-primary'>
          {item.shortName}
        </Caption>
      </View>
      <View>
        <Caption className='text-xs text-txt-dm-primary'>
          {item.price}
        </Caption>
        <Caption className='text-xs text-secondary text-right'>
          {item.priceChange}
        </Caption>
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

export default ExchangeItem;
