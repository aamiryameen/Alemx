import React from 'react';
import { Text, View, TouchableOpacity } from 'react-native';

import { COLORS } from 'lib/colors';
import Caption from 'components/typography/caption';
import TextPrimary from 'components/typography/text-primary';
import TextSecondary from 'components/typography/text-secondary';
import PriceUpIcon from '../../../../../assets/svgs/price-up.svg';
import ArrowDownIcon from '../../../../../assets/svgs/arrow-down.svg';


function WalletBalance() {
  return (
    <View className='items-center mt-5'>
      <TextSecondary className='text-sm'>
        TOTAL BALANCE
      </TextSecondary>
      <Text className='text-[52px] leading-[60px] font-sf-medium text-txt-dm-primary'>
        $3,103.31
      </Text>
      <View className='flex-row items-center mt-2.5'>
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
      </View>
    </View>
  );
}

export default WalletBalance;
