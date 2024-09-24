import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar, View } from 'react-native';
import Toast from 'react-native-toast-message';
import FastImage from 'react-native-fast-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import Button from 'components/button';
import { IS_IOS } from 'lib/constants/platform';
import useInstallReferrer from 'hooks/useInstallReferrer'; 
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import type { AuthStackScreenProps } from 'types/navigation';


function WelcomeScreen({ navigation }: AuthStackScreenProps<'Welcome'>) {
  const { referrerUrl } = useInstallReferrer();
  const [referralCode, setReferralCode] = useState('');

  function handleButtonPress(screen: 'SignUp' | 'Login') {
    if (screen == 'Login') {
      navigation.navigate(screen);
    }

    if (screen == 'SignUp') {
      navigation.navigate(screen, {
        referralCode,
      });
    }
  }

  useFocusEffect(
    useCallback(() => {
      if (IS_IOS) return;

      if (referrerUrl) {
        const params = new URLSearchParams(referrerUrl);
        const referralCodeValue = params.get('referralCode');

        Toast.show({
          type: 'success',
          text1: referrerUrl,
          text2: 'focus effect',
        });

        if (referralCodeValue) {
          setReferralCode(referralCodeValue);
        }
      }
    }, [referrerUrl, setReferralCode, IS_IOS])
  );

  useEffect(() => {
    if (referrerUrl) {
      const params = new URLSearchParams(referrerUrl);
      const referralCodeValue = params.get('referralCode');

      Toast.show({
        type: 'success',
        text1: referrerUrl,
        text2: 'effect',
      });

      if (referralCodeValue) {
        setReferralCode(referralCodeValue);
      }
    }
  }, [referrerUrl, setReferralCode]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <StatusBar
        translucent
        backgroundColor='transparent'
      />
      <View className='flex-1 justify-between'>
        <View className='flex-1 relative'>
          <View className='flex-1 items-center justify-center mx-16'>
            <StyledFastImage
              source={require('assets/images/logo-primary.webp')}
              className='w-full h-[85px]'
              resizeMode={FastImage.resizeMode.contain}
            />
            <TextPrimary className='top-2 text-center'>
              YOUR ATTENTION HAS A PRICE
            </TextPrimary>
          </View>
          <StyledFastImage
            source={require('assets/images/logo-x.png')}
            className='w-full h-full absolute'
          />
        </View>
        <View className='rounded-2xl px-6 py-8 mx-5 bottom-5 bg-secondary-bg'>
          <TextPrimary className='text-lg text-center mb-5 mx-2'>
            Welcome to all-in-one fintech and social media platform
          </TextPrimary>
          <Button
            className='mb-4'
            onPress={() => handleButtonPress('SignUp')}
          >
            Create Account
          </Button>
          <Button
            variant='primary-outlined'
            onPress={() => handleButtonPress('Login')}
          >
            Log In
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default WelcomeScreen;
