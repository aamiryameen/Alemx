import React, { useCallback } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Source } from 'react-native-fast-image';
import { lineDataItem } from 'react-native-gifted-charts';

import MyAssetCard from './asset-card';
import Headline from 'components/typography/headline';
import TextPrimary from 'components/typography/text-primary';
import ArrowRightIcon from '../../../../../assets/svgs/arrow-right.svg';


export type AssetType = {
  id: string;
  name: string;
  shortName: string;
  value: string;
  currency: string,
  priceChange: {
    type: string,
    value: string;
    percentage: number,
  },
  imageUrl: Source;
  chartData: lineDataItem[],
}

const DATA = [
  {
    id: '0',
    name: 'Bitcoin',
    shortName: 'BTC',
    value: '66,424.69',
    currency: '$',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 1.11,
    },
    imageUrl: require('../../../../../assets/images/bitcoin.png'),
    chartData: [
      { value: 0 },
      { value: 20 },
      { value: 18 },
      { value: 40 },
      { value: 36 },
      { value: 60 },
      { value: 54 },
      { value: 85 },
    ],
  },
  {
    id: '1',
    name: 'Ethereum',
    shortName: 'ETH',
    value: '3,176.36',
    currency: '$',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 0.99,
    },
    imageUrl: require('../../../../../assets/images/eth.png'),
    chartData: [
      { value: 0 },
      { value: 20 },
      { value: 18 },
      { value: 40 },
      { value: 36 },
      { value: 60 },
      { value: 54 },
      { value: 85 },
    ],
  },
];

function MyWalletAssets() {
  const renderAsset = useCallback(({ item }: { item: AssetType }) => {
    return <MyAssetCard asset={item} />
  }, []);

  return (
    <>
      <View className='flex-row items-center justify-between mb-3 mt-5 pr-5'>
        <Headline>
          My Assets
        </Headline>
        <TouchableOpacity className='flex-row items-center'>
          <TextPrimary className='mr-1'>
            View all
          </TextPrimary>
          <ArrowRightIcon />
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        <View className='flex-1 min-w-[2px] min-h-[2px]'>
          <FlashList
            data={DATA}
            renderItem={renderAsset}
            estimatedItemSize={176}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </ScrollView>
    </>
  );
}

export default MyWalletAssets;
