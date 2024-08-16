import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { MotiView } from 'moti';
import FastImage from 'react-native-fast-image';
import * as Progress from 'react-native-progress';
import { PieChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import Avatar from 'components/avatar';
import useToggle from 'hooks/useToggle';
import { getProfile } from 'services/user';
import { showErrorToast } from 'lib/utils/toast';
import Caption from 'components/typography/caption';
import StyledFastImage from 'components/styled/fast-image';
import useSendPoints from 'services/wallet/use-send-points';
import TextPrimary from 'components/typography/text-primary';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import type { RootStackScreenProps } from 'types/navigation';
import FaceIDIcon from 'assets/svgs/face-id.svg';


const RED = '#D32121';
const RED_DISABLED = '#150303';
const GREEN = '#0D1503';
const GREEN_DISABLED = '#7ED321';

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

  const setUser = useUser(state => state.setUser);

  const [pieData, setPieData] = useState([
    {
      value: 0,
      color: GREEN_DISABLED,
    },
    {
      value: 100,
      color: GREEN,
    },
  ]);

  const pieValue = pieData?.[0]?.value!;

  function handleRightPress() {
    if (watchedFirstImage) {
      setCurrentImageIndex(pieValue > 75 ? 1 : 0);

      setPieData([
        {
          value: pieValue > 75 ? 50 : 0,
          color: GREEN_DISABLED,
        },
        {
          value: pieValue > 75 ? 50 : 100,
          color: GREEN,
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
          color: GREEN_DISABLED,
        },
        {
          value: 100 - newValue,
          color: GREEN,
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
      });
    }
  }, [pieValue]);

  useEffect(() => {
    if (!tokenGenerated && pieValue < 100) return;

    (async () => {
      const res = await getProfile();

      if (res.success && res.data) {
        setUser(res.data);
      }
    })();
  }, []);

  useEffect(() => {
    if (!tokenGenerated && pieValue < 100) return;

    const timeout = setTimeout(() => {
      navigation.goBack();
    }, 2000);

    return () => clearTimeout(timeout);
  }, [tokenGenerated, pieValue]);

  useEffect(() => {
    if (imagePress) {
      setPieData([
        {
          value: pieData[0]?.value!,
          color: RED,
        },
        {
          value: pieData[1]?.value!,
          color: RED_DISABLED,
        },
      ]);
    }
  }, [imagePress])

  return (
    <SafeAreaView className='flex-1'>
      <View className='flex-row px-5 mt-5 mb-10'>
        <Avatar
          className='w-[44px] h-[44px]'
          source={require('assets/images/logo-token.jpeg')}
        />
        <View className='pl-2.5 top-0.5 flex-1'>
          <TextPrimary
            className='font-int-regular'
            numberOfLines={1}
          >
            Alemx
          </TextPrimary>
          <Caption>
            Sponsored Ad
          </Caption>
        </View>
        <View className='h-[44px] ml-2'>
          {pieValue < 100 && (
            <View className='flex-row h-full relative'>
              <PieChart
                donut
                isAnimated
                innerRadius={17}
                radius={21}
                backgroundColor={COLORS.primaryBg}
                data={pieData}
                showTextBackground
                animationDuration={60}
              />
              <View className='absolute w-full h-full items-center justify-center'>
                <FaceIDIcon fill={imagePress ? RED : GREEN_DISABLED} />
              </View>
            </View>
          )}
          {tokenGenerated && pieValue === 100 && (
            <View className='relative w-[44px] h-full rounded-full overflow-hidden'>
              <StyledFastImage
                className='w-full h-full overflow-hidden'
                source={require('assets/images/logo-token.jpeg')}
              />
            </View>
          )}
        </View>
      </View>
      <Pressable
        className='w-full h-[492px] justify-start'
        onPressIn={toggleImagePress}
        onPressOut={toggleImagePress}
      >
        {currentImageIndex === 0 && (
          <MotiView
            className='w-full h-[390px]'
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <StyledFastImage
              className='w-full h-full'
              resizeMode={FastImage.resizeMode.contain}
              onLoadEnd={() => setImageLoaded(true)}
              source={require('assets/images/alemx.png')}
            />
          </MotiView>
        )}
        {currentImageIndex === 1 && (
          <MotiView
            className='w-full h-[390px]'
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <StyledFastImage
              className='w-full h-full'
              resizeMode={FastImage.resizeMode.contain}
              onLoadEnd={() => setImageLoaded(true)}
              source={require('assets/images/alemx2.png')}
            />
          </MotiView>
        )}
        <View className='absolute w-full top-6 px-5 z-50'>
          <Progress.Bar
            progress={pieValue / 100}
            width={null}
            borderWidth={0}
            unfilledColor='#333333'
            color={COLORS.txtDmPrimary}
            height={4}
          />
        </View>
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
