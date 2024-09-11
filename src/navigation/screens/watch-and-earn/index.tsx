import React, { useEffect, useState } from 'react';
import { View, ScrollView, TouchableOpacity } from 'react-native';
import { MotiView } from 'moti';
import Toast from 'react-native-toast-message';
import FastImage from 'react-native-fast-image';
import * as Progress from 'react-native-progress';
import { PieChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ALEMX_REWARD_LABEL,
  ALEMX_POINT_SYMBOL,
} from 'lib/constants/alemx-symbol';
import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import Button from 'components/button';
import Avatar from 'components/avatar';
import { getProfile } from 'services/user';
import { showErrorToast } from 'lib/utils/toast';
import Caption from 'components/typography/caption';
import BaseSkeleton from 'components/base-skeleton';
import LoadingModal from 'components/modals/loading';
import useAdverts from 'services/adverts/use-adverts';
import StyledFastImage from 'components/styled/fast-image';
import useSendPoints from 'services/wallet/use-send-points';
import TextPrimary from 'components/typography/text-primary';
import useSendAnswer from 'services/questions/use-send-answer';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import type { RootStackScreenProps } from 'types/navigation';
import FaceIDIcon from 'assets/svgs/face-id.svg';


const RED = '#D32121';
const RED_DISABLED = '#150303';
const GREEN = '#0D1503';
const GREEN_DISABLED = '#7ED321';


function WatchAndEarnScreen({ navigation }: RootStackScreenProps<'WatchAndEarn'>) {
  const { data: advert, isLoading } = useAdverts();

  const { mutate: sendPoints } = useSendPoints();
  const { refetch: refetchBalance } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const { mutate: sendAnswer, isPending } = useSendAnswer();

  const [imagePress, setImagePress] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [tokenGenerated, setTokenGenerated] = useState(false);

  const setUser = useUser(state => state.setUser);
  const [selectedAnswer, setSelectedAnswer] = useState<number | undefined>(undefined);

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

  function handleGoBack() {
    navigation.goBack();
  }

  function handleStartShouldSetResponder() {
    return true;
  }

  function handleResponderGrant() {
    setImagePress(true);
  }

  function handleResponderRelease() {
    setImagePress(false);
  }

  function handleResponderTerminate() {
    setImagePress(false);
  }

  function handleSurveyAnswer() {
    if (!selectedAnswer) return;

    sendAnswer({
      option_id: selectedAnswer,
      question_id: advert?.data.question.id!,
    }, {
      onSuccess: () => {
        Toast.show({
          type: 'success',
          text1: 'Answer successfully sent',
        });

        handleGoBack();
      },
      onError: () => {
        showErrorToast('Can not send the answer right now');

        handleGoBack();
      },
    });
  }

  useEffect(() => {
    if (pieValue === 100 || imagePress || !imageLoaded) return;

    const interval = setInterval(() => {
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

  }, [pieData, imagePress, imageLoaded]);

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
  }, [imagePress]);

  return (
    <SafeAreaView className='flex-1'>
      {isPending && <LoadingModal />}
      <ScrollView
        className='flex-1'
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View className='flex-row px-5 mt-2 mb-4'>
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
            {!isLoading && (
              <>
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
              </>
            )}
          </View>
        </View>
        {isLoading && (
          <View className='w-full h-[390px] relative'>
            <BaseSkeleton
              width='100%'
              height='100%'
            />
            <View className='absolute top-0 left-0 bottom-0 right-0 items-center justify-center'>
              <TextPrimary>
                Ad Loading...
              </TextPrimary>
            </View>
          </View>
        )}
        {!isLoading && advert?.success && advert?.data && (
          <View
            className='w-full h-[390px]'
            onStartShouldSetResponder={handleStartShouldSetResponder}
            onResponderGrant={handleResponderGrant}
            onResponderRelease={handleResponderRelease}
            onResponderTerminate={handleResponderTerminate}
          >
            <MotiView
              className='w-full h-[390px]'
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <StyledFastImage
                className='w-full h-full'
                resizeMode={FastImage.resizeMode.contain}
                onLoadEnd={() => setImageLoaded(true)}
                source={{ uri: advert?.data?.advert?.url }}
              />
            </MotiView>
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
          </View>
        )}
        {!isLoading && tokenGenerated && advert?.data?.question && advert?.data?.answers && (
          <View className='flex-1 mt-8 mx-5'>
            <View className='bg-red py-2 items-center justify-center rounded-lg'>
              <TextPrimary className='text-center font-int-semibold'>
                {advert?.data?.question.question}
              </TextPrimary>
            </View>
            <View className='my-5 ml-5'>
              {advert?.data?.answers.map(({ id, option }) => {
                const selected = selectedAnswer === id;

                return (
                  <TouchableOpacity
                    key={id}
                    disabled={selected}
                    onPress={() => setSelectedAnswer(id)}
                    className='flex-row items-center mb-3'
                  >
                    <View
                      className={`w-5 h-5 rounded-full bg-white ${selected && 'bg-primary'}`}
                    />
                    <Caption className='ml-3 uppercase'>
                      {option}
                    </Caption>
                  </TouchableOpacity>
                )
              })}
            </View>
            <View className='flex-row items-center space-x-8 mb-5'>
              <Button
                size='small'
                className='flex-1'
                variant='secondary'
                onPress={handleGoBack}
                disabled={pieValue < 100}
              >
                Cancel
              </Button>
              <Button
                size='small'
                className='flex-1'
                onPress={handleSurveyAnswer}
                disabled={pieValue < 100 || !selectedAnswer}
              >
                Send
              </Button>
            </View>
            <View className='self-center items-center justify-center h-10 px-5 rounded-md bg-red'>
              <Caption className='text-center text-white uppercase'>
                Answer and Earn 5 {ALEMX_REWARD_LABEL}
              </Caption>
            </View>
         </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default WatchAndEarnScreen;
