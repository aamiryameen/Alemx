import React, { useCallback, useMemo } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useNavigation } from '@react-navigation/native';

import Headline from 'components/typography/headline';
import TextPrimary from 'components/typography/text-primary';
import useTransactions from 'services/wallet/use-transactions';
import TransactionCard from 'navigation/screens/wallet/transactions/transaction';
import type { EarnedAlem } from 'types/base/EarnedAlem';
import type { WalletStackScreenProps } from 'types/navigation';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';


// const DATA = [
//   {
//     id: '0',
//     name: 'Bitcon BTC',
//     amount: '$55.50',
//     date: '17.06.2024 • 12:32',
//     imageUrl: require('assets/images/bitcoin.png'), 
//   },
//   {
//     id: '1',
//     name: 'Solana SOL',
//     amount: '$20.00',
//     date: '12.06.2024 • 12:00',
//     imageUrl: require('assets/images/solana.webp'),
//   },
//   {
//     id: '2',
//     name: 'Ethereum ETH',
//     amount: '$100.80',
//     date: '10.06.2024 • 18:45',
//     imageUrl: require('assets/images/eth.png'),
//   },
// ];

function MyTransactions() {
  const navigation = useNavigation<WalletStackScreenProps<'Wallet'>['navigation']>();

  const {
    data: transactionsData,
    isLoading: transactionsLoading,
  } = useTransactions();

  const transactions = useMemo(() => {
    return transactionsData?.pages.map(i => i.data.data).flat().slice(0, 5);
  }, [transactionsData]);

  const renderTransaction = useCallback(({ item }: { item: EarnedAlem }) => {
    return <TransactionCard transaction={item} />
  }, []);

  function handleViewAllPress() {
    navigation.navigate('EarningHistory');
  }

  return (
    <>
      <View className='flex-row items-center justify-between mb-3 mt-8 pr-5'>
        <Headline>
          Attention seconds
        </Headline>
        <TouchableOpacity
          className='flex-row items-center'
          onPress={handleViewAllPress}
        >
          <TextPrimary className='mr-1'>
            View all
          </TextPrimary>
          <ArrowRightIcon width={20} height={20} />
        </TouchableOpacity>
      </View>
      <View className='flex-1 min-w-[2px] min-h-[2px] pr-5'>
        <FlashList
          data={transactions}
          renderItem={renderTransaction}
          estimatedItemSize={68}
          bounces={false}
          showsHorizontalScrollIndicator={false}
        />
      </View>
    </>
  );
}

export default MyTransactions;
