import React from 'react';
import { View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { COLORS } from 'lib/colors';
import Caption from 'components/typography/caption';
import StyledBlurView from 'components/styled/blur-view';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import type { WalletAssetType } from 'lib/constants/wallet-assets';


interface Props {
  asset: WalletAssetType;
}

function MyAssetCard({ asset }: Props) {
  return (
    <View className='w-[164px] h-[176px] bg-dm-primary px-3 py-4 rounded-[20px] mr-3'>
      <View className='flex-row'>
        <StyledFastImage
          source={asset.imageUrl}
          className='w-9 h-9 rounded-full'
        />
        <View className='ml-2'>
          <TextPrimary>
            {asset.name}
          </TextPrimary>
          <Caption className='text-xs'>
            {asset.shortName}
          </Caption>
        </View>
      </View>
      <View className='w-[140px] self-center justify-center items-center'>
        <LineChart
          initialSpacing={0}
          endSpacing={0}
          spacing={25}
          data={asset.chartData}
          hideDataPoints
          isAnimated
          animateOnDataChange
          hideAxesAndRules
          hideRules
          hideYAxisText
          color={COLORS.secondary}
          height={40}
          thickness={2}
          maxValue={100}
          animationEasing={800}
        />
      </View>
      {asset.id == '1' && (
        <>
          <View>
            <TextPrimary>
              {asset.currency}{asset.value}
            </TextPrimary>
            <Caption className='text-secondary font-sf-medium mt-1'>
              {asset.currency}{asset.priceChange.value} • {asset.priceChange.percentage}%
            </Caption>
          </View>
          <View className='absolute top-0 left-0 bottom-0 right-0 overflow-hidden'>
            <StyledBlurView
              className='absolute top-0 left-0 bottom-0 right-0'
              blurType='light'
              blurAmount={3}
              reducedTransparencyFallbackColor={COLORS.primaryBg}
              overlayColor='#00000000' 
            />
          </View>
        </>
      )}
    </View>
  );
}

export default MyAssetCard;
