import React from 'react';
import { View } from 'react-native';

import Caption from 'components/typography/caption';
import { getLeftDaysForEarning } from 'lib/utils/date';
import TextPrimary from 'components/typography/text-primary';
import { TRANSACTION_TYPE_DATA } from 'lib/constants/transaction-type';
import type { EarnedAlem } from 'types/base/EarnedAlem';
import ClockIcon from 'assets/svgs/clock.svg';


interface Props {
  transaction: EarnedAlem;
}

function TransactionCard({ transaction }: Props) {
  return (
    <View
      className='h-[72px] flex-row items-center bg-secondary-bg px-3 mb-4 rounded-[20px]'
    >
      <View className='flex-1 ml-2'>
        <TextPrimary>
          {transaction.amount} ${transaction.asset_symbol}
        </TextPrimary>
        <Caption>
        {TRANSACTION_TYPE_DATA?.[transaction.tx_type]?.text ?? transaction.tx_type}
        </Caption>
      </View>
      <View className='flex-row items-center'>
        <ClockIcon />
        <View className='flex-row items-center space-x-1 ml-2'>
          <View className='items-center'>
            <Caption className='text-white'>
              {getLeftDaysForEarning(transaction.created)}
            </Caption>
            <Caption className='text-[8px] uppercase'>
              days
            </Caption>
          </View>
        </View>
        </View>
    </View>
  );
}

export default TransactionCard;
