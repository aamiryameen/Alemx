import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { MotiView } from 'moti';
import FastImage from 'react-native-fast-image';
import { PieChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from 'lib/colors';
import useToggle from 'hooks/useToggle';
import { showErrorToast } from 'lib/utils/toast';
import StyledFastImage from 'components/styled/fast-image';
import useSendPoints from 'services/wallet/use-send-points';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import type { RootStackScreenProps } from 'types/navigation';


function WatchAndEarnScreen({ navigation }: RootStackScreenProps<'WatchAndEarn'>) {
  const { mutate: sendPoints } = useSendPoints();
  const { refetch: refetchBalance } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const [imageLoaded, setImageLoaded] = useState(false);
  const [imagePress, toggleImagePress] = useToggle(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [watchedFirstImage, setWatchedFirstImage] = useState(false);
  const [tokenGenerated, setTokenGenerated] = useState(false);

  const [pieData, setPieData] = useState([
    {
      value: 0,
      color: COLORS.red,
    },
    {
      value: 100,
      color: COLORS.gray90,
    },
  ]);

  const pieValue = pieData?.[0]?.value!;

  function handleRightPress() {
    if (watchedFirstImage) {
      setCurrentImageIndex(pieValue > 75 ? 1 : 0);

      setPieData([
        {
          value: pieValue > 75 ? 50 : 0,
          color: COLORS.red,
        },
        {
          value: pieValue > 75 ? 50 : 100,
          color: COLORS.gray90,
        },
      ]);
    }
  }

  useEffect(() => {
    const interval = setInterval(() => {
      if (pieValue === 100 || imagePress || !imageLoaded) return;

      if (pieValue === 50 && !watchedFirstImage) {
        setWatchedFirstImage(true);
      }

      if (pieValue === 50 && currentImageIndex === 0) {
        setCurrentImageIndex(1);

        return;
      }

      const newValue = pieValue + 0.5;

      setPieData([
        {
          value: newValue,
          color: COLORS.red,
        },
        {
          value: 100 - newValue,
          color: COLORS.gray90,
        },
      ]);
    }, 40);

    return () => clearInterval(interval);

  }, [pieData, imagePress, watchedFirstImage, imageLoaded, currentImageIndex]);

  useEffect(() => {
    if (pieValue === 70) {
      sendPoints(undefined, {
        onSuccess: () => {
          setTokenGenerated(true);
          refetchBalance();
        },
        onError: (err) => {
          // @ts-ignore
          const errorMessage = err?.response?.data?.error;
          navigation.goBack();
          showErrorToast(errorMessage ?? 'Can not get airdrop now');
        },
      })
    }
  }, [pieValue]);

  useEffect(() => {
    if (!tokenGenerated && pieValue < 100) return;

    const timeout = setTimeout(() => {
      navigation.goBack();
    }, 2000);

    return () => clearTimeout(timeout);
  }, [tokenGenerated, pieValue]);

  return (
    <SafeAreaView className='flex-1'>
      <View className='items-center top-5 h-[60px]'>
        {pieValue < 100 && (
          <View className='flex-row h-full'>
            <PieChart
              donut
              isAnimated
              innerRadius={25}
              radius={30}
              backgroundColor={COLORS.primaryBg}
              data={pieData}
              showTextBackground
              animationDuration={60}
            />
          </View>
        )}
        {tokenGenerated && pieValue === 100 && (
          <View className='relative w-[60px] h-full rounded-full overflow-hidden'>
            <StyledFastImage
              className='w-full h-full overflow-hidden'
              source={require('../../../../assets/images/logo-token.jpeg')}
            />
          </View>
        )}
      </View>
      <Pressable
        className='flex-1 relative bottom-16'
        onPressIn={toggleImagePress}
        onPressOut={toggleImagePress}
      >
        {currentImageIndex === 0 && (
          <MotiView
            className='w-full h-full'
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <StyledFastImage
              className='w-full h-full'
              resizeMode={FastImage.resizeMode.contain}
              onLoadEnd={() => setImageLoaded(true)}
              source={require('../../../../assets/images/alemx.png')}
            />
          </MotiView>
        )}
        {currentImageIndex === 1 && (
          <MotiView
            className='w-full h-full'
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <StyledFastImage
              className='w-full h-full'
              resizeMode={FastImage.resizeMode.contain}
              onLoadEnd={() => setImageLoaded(true)}
              source={require('../../../../assets/images/alemx2.png')}
            />
          </MotiView>
        )}
        <View className='absolute flex-row w-full h-full space-x-20'>
          <View className='flex-1' />
          <Pressable
            className='flex-1'
            onPress={handleRightPress}
            onPressIn={toggleImagePress}
            onPressOut={toggleImagePress}
          />
        </View>
      </Pressable>
    </SafeAreaView>
  );
}

export default WatchAndEarnScreen;
