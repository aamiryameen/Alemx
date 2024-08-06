import React from 'react';
import { Pressable, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { COLORS } from 'lib/colors';
import useToggle from 'hooks/useToggle';
import { IS_IOS } from 'lib/constants/platform';
import Caption from 'components/typography/caption';
import StyledBlurView from 'components/styled/blur-view';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import EarningHistoryModal from 'components/modals/earning-history';
import type { WalletAssetType } from 'lib/constants/wallet-assets';


interface Props {
  asset: WalletAssetType;
}

function MyAssetCard({ asset }: Props) {
  const { data, isLoading } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const [historyModal, toggleHistoryModal] = useToggle(false);

  function handleCardPress() {
    if (asset.id == '0') {
      toggleHistoryModal()
    }
  }

  const balanceData = data?.data?.[0];
  const balance = balanceData?.funding_balance?.available_balance ?? 0;
  const symbol = balanceData?.asset_symbol ?? ALEMX_POINT_SYMBOL;

  return (
    <Pressable
      onPress={handleCardPress}
      className='w-[164px] h-[176px] bg-secondary-bg px-3 py-4 rounded-[20px] mr-3'
    >
      <View className='flex-row'>
        <StyledFastImage
          source={asset.imageUrl}
          className='w-9 h-9 rounded-full'
        />
        <View className='ml-2'>
          <TextPrimary>
            {asset.name}
          </TextPrimary>
          <Caption>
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
      {(asset.id == '0' && !isLoading ) && (
        <TextPrimary className='mt-5'>
          {balance} {symbol}
        </TextPrimary>
      )}
      {asset.id == '1' && (
        <>
          <View>
            <TextPrimary>
              {asset.currency}{asset.value}
            </TextPrimary>
            <Caption className='text-secondary font-int-medium mt-1'>
              {asset.currency}{asset.priceChange.value} • {asset.priceChange.percentage}%
            </Caption>
          </View>
          <View className='absolute top-0 left-0 bottom-0 right-0 overflow-hidden rounded-[20px]'>
            <StyledBlurView
              className='absolute top-0 left-0 bottom-0 right-0'
              blurType='light'
              blurAmount={IS_IOS ? 2 : 1}
              reducedTransparencyFallbackColor={COLORS.primaryBg}
              overlayColor='#00000000'
            />
          </View>
        </>
      )}
      <EarningHistoryModal
        open={historyModal}
        toggleOpen={toggleHistoryModal}
      />
    </Pressable>
  );
}

export default MyAssetCard;
