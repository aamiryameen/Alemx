import React, { useCallback } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Source } from 'react-native-fast-image';
import { lineDataItem } from 'react-native-gifted-charts';

import MyAssetCard from './asset-card';
import IconButton from 'components/icon-button';
import Headline from 'components/typography/headline';
import TextPrimary from 'components/typography/text-primary';
import PlusIcon from '../../../../../assets/svgs/plus.svg';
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
    value: '42,302.42',
    currency: '$',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 0.56,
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
    name: 'Bitcoin',
    shortName: 'BTC',
    value: '42,302.42',
    currency: '$',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 0.56,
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
    id: '2',
    name: 'Bitcoin',
    shortName: 'BTC',
    value: '42,302.42',
    currency: '$',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 0.56,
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
        <IconButton className='w-14 h-[176px] bg-dm-primary mr-3'>
          <View className='w-8 h-8 items-center justify-center bg-dm-tertiary rounded-full'>
            <PlusIcon />
          </View>
        </IconButton>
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
