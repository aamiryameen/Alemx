import React, { useCallback } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Source } from 'react-native-fast-image';

import TransactionCard from './transaction';
import IconButton from 'components/icon-button';
import Headline from 'components/typography/headline';
import FilterIcon from '../../../../../assets/svgs/filter.svg';
import SearchIcon from '../../../../../assets/svgs/search.svg';


export type Transaction = {
  id: string;
  name: string;
  amount: string;
  date: string;
  imageUrl: Source;
}

const DATA = [
  {
    id: '0',
    name: 'Starbucks Jumeriah',
    amount: '-$9.50',
    date: '17.01.2024 • 12:32',
    imageUrl: require('../../../../../assets/images/starbucks.png'),
  },
  {
    id: '1',
    name: 'Starbucks Jumeriah',
    amount: '-$9.50',
    date: '17.01.2024 • 12:32',
    imageUrl: require('../../../../../assets/images/starbucks.png'),
  },
  {
    id: '2',
    name: 'Starbucks Jumeriah',
    amount: '-$9.50',
    date: '17.01.2024 • 12:32',
    imageUrl: require('../../../../../assets/images/starbucks.png'),
  },
  {
    id: '3',
    name: 'Starbucks Jumeriah',
    amount: '-$9.50',
    date: '17.01.2024 • 12:32',
    imageUrl: require('../../../../../assets/images/starbucks.png'),
  },
];

function MyTransactions() {
  const renderTransaction = useCallback(({ item }: { item: Transaction }) => {
    return <TransactionCard transaction={item} />
  }, []);

  return (
    <>
      <View className='flex-row items-center justify-between mb-3 mt-5 pr-5'>
        <Headline>
          Transactions
        </Headline>
        <View className='flex-row items-center'>
          <IconButton className='mr-5'>
            <FilterIcon />
          </IconButton>
          <IconButton>
            <SearchIcon />
          </IconButton>
        </View>
      </View>
      <View className='flex-1 min-w-[2px] min-h-[2px] pr-5'>
        <FlashList
          data={DATA}
          renderItem={renderTransaction}
          estimatedItemSize={68}
        />
      </View>
    </>
  );
}

export default MyTransactions;
