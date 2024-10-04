import React, {
  // lazy,
  // Suspense,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {
  View,
  ScrollView,
  BackHandler,
  TouchableOpacity,
} from 'react-native';
import {
  CommonActions,
  useFocusEffect,
} from '@react-navigation/native';
import { MotiView } from 'moti';
import Toast from 'react-native-toast-message';
import FastImage from 'react-native-fast-image';
import { PieChart } from 'react-native-gifted-charts';
import { SafeAreaView } from 'react-native-safe-area-context';
// import { CFR } from '@yeomessaging/yeo-react-native-cfr-sdk/src';

import {
  // ALEMX_REWARD_LABEL,
  ALEMX_POINT_SYMBOL,
} from 'lib/constants/alemx-symbol';
import { COLORS } from 'lib/colors';
import Button from 'components/button';
import Avatar from 'components/avatar';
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
import ErrorBigIcon from 'assets/svgs/error-big.svg';


// const CFR = lazy(() =>
//   import('@yeomessaging/yeo-react-native-cfr-sdk/src').then(module => ({
//     default: module.CFR
//   }))
// );


const RED = '#D32121';
const RED_DISABLED = '#150303';
const GREEN = '#0D1503';
const GREEN_DISABLED = '#7ED321';


function WatchAndEarnScreen({ navigation }: RootStackScreenProps<'WatchAndEarn'>) {
  const { data: advert, isLoading, isError } = useAdverts();

  const { mutate: sendPoints } = useSendPoints();
  const { refetch: refetchBalance } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const { mutate: sendAnswer, isPending } = useSendAnswer();

  const [imagePress, setImagePress] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [tokenGenerated, setTokenGenerated] = useState(false);

  // const [faceDetected, setFaceDetected] = useState(false);
  // const [faceIsMatching, setFaceIsMatching] = useState(false);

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
    const canGoBack = navigation.canGoBack();

    if (canGoBack) {
      navigation.goBack();
    } else {
      handleBackToHome();
    }
  }

  function handleBackToHome() {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [
          {
            name: 'BottomTabs',
            state: {
              index: 0,
              routes: [
                {
                  name: 'HomeStack',
                  state: {
                    index: 0,
                    routes: [
                      { name: 'Home' },
                    ],
                  },
                },
              ],
            },
          },
        ],
      })
    );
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

  // function handleFaceDetected(distance: number) {
  //   console.log(distance)
  // }

  // function getEnrollmentStatus(status: string) {
  //   console.log('Enrollment Status:', status);
  // }

  // function handleFacesDetected(faces: string) {
  //   console.log({ faces })
  //   if (faces === 'No Faces Detected' && faceDetected) {
  //     setFaceDetected(false);
  //   }

  //   if (faces === 'Face Detected' && !faceDetected) {
  //     setFaceDetected(true);
  //   }
  // }

  // function getSimilarityMatch(similarity: string) {
  //   if (similarity === 'Face not a match' && faceIsMatching) {
  //     setFaceIsMatching(false)
  //   }

  //   if (similarity === 'Face a match' && !faceIsMatching) {
  //     setFaceIsMatching(true)
  //   }
  // }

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

        navigation.goBack();
      },
      onError: () => {
        showErrorToast('Can not send the answer right now');

        navigation.goBack();
      },
    });
  }

  useEffect(() => {
    if (pieValue === 100 || imagePress || !imageLoaded || isError) return;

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

  }, [pieData, imagePress, imageLoaded, isError]);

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
    if (imagePress && imageLoaded) {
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
  }, [imagePress, imageLoaded]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        const canGoBack = navigation.canGoBack();
        if (canGoBack) {
          return false;
        } else {
          handleBackToHome();
          return true;
        }
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress
      );

      return () => subscription.remove();
    }, [navigation])
  );

  return (
    <SafeAreaView className='flex-1'>
      {isPending && <LoadingModal />}
      <ScrollView
        bounces={false}
        contentContainerStyle={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {!isLoading && isError && (
          <View className='flex-1 h-full m-10 items-center justify-center'>
            <ErrorBigIcon />
            <TextPrimary className='text-center my-5'>
              Sorry, Advert doesn't exist right now, please check again later.
            </TextPrimary>
            <Button onPress={handleGoBack}>
              Back
            </Button>
          </View>
        )}
        {!isError && (
          <View className='flex-row px-5 mt-2 mb-4'>
            {isLoading && (
              <BaseSkeleton
                radius={50}
                width={46}
                height={46}
              />
            )}
            {!isLoading && advert?.success && advert?.data && (
              <>
                <Avatar
                  className='w-[44px] h-[44px]'
                  source={require('assets/images/logo-token.jpeg')}
                />
                <TextPrimary
                  numberOfLines={1}
                  className='flex-1 pl-2.5 top-2'
                >
                  Alemx
                </TextPrimary>
                <View className='h-[44px] ml-2'>
                  {/* <Suspense fallback={undefined}>
                    <View className='w-[1px] h-[1px] absolute top-0 left-0'>
                      <CFR
                        // onFaceDetected={handleFaceDetected}
                        onFacesDetected={handleFacesDetected} 
                        enrollmentStatus={getEnrollmentStatus} 
                        similarityMatch={getSimilarityMatch} 
                        similarityStatus={true}
                        similairtyThreshold={0.08}
                      />
                    </View>
                  </Suspense> */}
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
                        <FaceIDIcon
                          fill={imagePress ? RED : GREEN_DISABLED}
                        />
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
              </>
            )}
          </View>
        )}
        {isLoading && (
          <View className='w-full h-[390px] relative'>
            <BaseSkeleton
              width='100%'
              height='100%'
            />
            <View className='absolute top-0 left-0 bottom-0 right-0 items-center justify-center'>
              <TextPrimary className='text-red font-int-bold'>
                Ad Loading...
              </TextPrimary>
            </View>
          </View>
        )}
        {!isLoading && advert?.success && advert?.data && !isError && (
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
          </View>
        )}
        {(!isLoading && advert?.data?.question && advert?.data?.answers && tokenGenerated) && (
          <View className='flex-1 mt-5 mx-5'>
            <View className='bg-red p-2 items-center justify-center rounded-lg'>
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
            <View className='flex-row flex-1 items-center space-x-3 mb-5'>
              <Button
                size='small'
                className='w-[33%]'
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
                Send and Get +5 seconds
              </Button>
            </View>
         </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default WatchAndEarnScreen;
