import React from 'react';
import { View } from 'react-native';
import { Transaction } from '..';

import IconButton from 'components/icon-button';
import Caption from 'components/typography/caption';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import DotsHorizontal from '../../../../../../assets/svgs/dots-horizontal.svg';


interface Props {
  transaction: Transaction;
}

function TransactionCard({ transaction }: Props) {
  return (
    <View
      className='h-[68px] flex-row items-center bg-dm-primary px-3 mb-5 rounded-[20px]'
    >
      <StyledFastImage
        source={transaction.imageUrl}
        className='w-9 h-9'
      />
      <View className='flex-1 ml-2'>
        <TextPrimary>
          {transaction.name}
        </TextPrimary>
        <Caption className='text-xs mt-0.5'>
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
    </View>
  );
}

export default TransactionCard;
