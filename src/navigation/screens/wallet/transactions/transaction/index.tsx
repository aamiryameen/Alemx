import React from 'react';
import { View } from 'react-native';
import { Transaction } from '..';

import { COLORS } from 'lib/colors';
import IconButton from 'components/icon-button';
import { IS_IOS } from 'lib/constants/platform';
import Caption from 'components/typography/caption';
import StyledBlurView from 'components/styled/blur-view';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import DotsHorizontal from 'assets/svgs/dots-horizontal.svg';


interface Props {
  transaction: Transaction;
}

function TransactionCard({ transaction }: Props) {
  return (
    <View
      className='h-[68px] flex-row items-center bg-secondary-bg px-3 mb-5 rounded-[20px]'
    >
      <StyledFastImage
        source={transaction.imageUrl}
        className='w-9 h-9'
      />
      <View className='flex-1 ml-2'>
        <TextPrimary>
          {transaction.name}
        </TextPrimary>
        <Caption className='mt-0.5'>
          {transaction.date}
        </Caption>
      </View>
      <TextPrimary className='mr-5'>
        {transaction.amount}
      </TextPrimary>
      <IconButton>
        <DotsHorizontal
          width={16}
          height={16}
        />
      </IconButton>
      <View className='absolute top-0 left-0 bottom-0 right-0 overflow-hidden rounded-md'>
        <StyledBlurView
          className='absolute top-0 left-0 bottom-0 right-0'
          blurType='light'
          blurAmount={IS_IOS ? 2 : 1}
          reducedTransparencyFallbackColor={COLORS.white}
          overlayColor='#00000000'
        />
      </View>
    </View>
  );
}

export default TransactionCard;
