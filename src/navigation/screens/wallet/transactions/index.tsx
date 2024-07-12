import React, { useCallback } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Source } from 'react-native-fast-image';

import { COLORS } from 'lib/colors';
import useSoon from 'hooks/useSoon';
import IconButton from 'components/icon-button';
import Headline from 'components/typography/headline';
import AvailableSoon from 'components/available-soon';
import StyledBlurView from 'components/styled/blur-view';
import TransactionCard from 'navigation/screens/wallet/transactions/transaction';
import FilterIcon from 'assets/svgs/filter.svg';
import SearchIcon from 'assets/svgs/search.svg';


export type Transaction = {
  id: string;
  name: string;
  amount: string;
  date: string;
  imageUrl: Source;
};

const DATA = [
  {
    id: '0',
    name: 'Bitcon BTC',
    amount: '$55.50',
    date: '17.01.2024 • 12:32',
    imageUrl: require('assets/images/bitcoin.png'), 
  },
  {
    id: '1',
    name: 'Bitcon BTC',
    amount: '$20.00',
    date: '17.01.2024 • 12:32',
    imageUrl: require('assets/images/bitcoin.png'),
  },
  {
    id: '2',
    name: 'Bitcon BTC',
    amount: '$100.80',
    date: '17.01.2024 • 12:32',
    imageUrl: require('assets/images/bitcoin.png'),
  },
  {
    id: '3',
    name: 'Bitcon BTC',
    amount: '$2.50',
    date: '17.01.2024 • 12:32',
    imageUrl: require('assets/images/bitcoin.png'),
  },
];

function MyTransactions() {
  const [showSoonMessage, showAlert] = useSoon();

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
          <IconButton className='mr-5' onPress={showAlert}>
            <FilterIcon />
          </IconButton>
          <IconButton onPress={showAlert}>
            <SearchIcon />
          </IconButton>
        </View>
        <AvailableSoon
          show={showSoonMessage}
          positionFrom={{ top: -40 }}
          positionTo={{ top: 80 }}
        />
      </View>
      <View className='flex-1 min-w-[2px] min-h-[2px] pr-5'>
        <FlashList
          data={DATA}
          renderItem={renderTransaction}
          estimatedItemSize={68}
          showsHorizontalScrollIndicator={false}
        />
        <View className='absolute top-0 left-0 bottom-0 right-0 overflow-hidden'>
          <StyledBlurView
            className='absolute top-0 left-0 bottom-0 right-0'
            blurType='light'
            blurAmount={1}
            reducedTransparencyFallbackColor={COLORS.primaryBg}
            overlayColor='#00000000' 
          />
        </View>
      </View>
    </>
  );
}

export default MyTransactions;
