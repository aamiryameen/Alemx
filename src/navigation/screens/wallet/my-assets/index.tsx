import React, { useCallback } from 'react';
import { ScrollView, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import MyAssetCard from './asset-card';
import TextPrimary from 'components/typography/text-primary';
import { WALLET_ASSETS_DATA, WalletAssetType } from 'lib/constants/wallet-assets';


function MyWalletAssets() {
  const renderAsset = useCallback(({ item }: { item: WalletAssetType }) => {
    return <MyAssetCard asset={item} />
  }, []);

  return (
    <>
      <View className='mb-3 mt-5 pr-5'>
        <TextPrimary className='text-center'>
          Will be available soon
        </TextPrimary>
        {/* <Headline>
          My Assets
        </Headline>
        <TouchableOpacity className='flex-row items-center'>
          <TextPrimary className='mr-1'>
            View all
          </TextPrimary>
          <ArrowRightIcon />
        </TouchableOpacity> */}
      </View>
      <ScrollView
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
      >
        <View className='flex-1 min-w-[2px] min-h-[2px]'>
          <FlashList
            data={WALLET_ASSETS_DATA}
            renderItem={renderAsset}
            estimatedItemSize={176}
            horizontal
            bounces={false}
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </ScrollView>
    </>
  );
}

export default MyWalletAssets;
