import React, { useCallback } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Source } from 'react-native-fast-image';

import { COLORS } from 'lib/colors';
import Headline from 'components/typography/headline';
import StyledBlurView from 'components/styled/blur-view';
import TransactionCard from 'navigation/screens/wallet/transactions/transaction';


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
    date: '17.06.2024 • 12:32',
    imageUrl: require('assets/images/bitcoin.png'), 
  },
  {
    id: '1',
    name: 'Solana SOL',
    amount: '$20.00',
    date: '12.06.2024 • 12:00',
    imageUrl: require('assets/images/solana.webp'),
  },
  {
    id: '2',
    name: 'Ethereum ETH',
    amount: '$100.80',
    date: '10.06.2024 • 18:45',
    imageUrl: require('assets/images/eth.png'),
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
      </View>
      <View className='flex-1 min-w-[2px] min-h-[2px] pr-5'>
        <FlashList
          data={DATA}
          renderItem={renderTransaction}
          estimatedItemSize={68}
          bounces={false}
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
