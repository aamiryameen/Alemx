import React from 'react';
import { StatusBar, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { SafeAreaView } from 'react-native-safe-area-context';
// import { PermissionsRequest } from '@yeomessaging/yeo-react-native-cfr-sdk/src';

import Button from 'components/button';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import VersionInfo from 'components/version-info';
import type { AuthStackScreenProps } from 'types/navigation';

function WelcomeScreen({ navigation }: AuthStackScreenProps<'Welcome'>) {
  function handleButtonPress(screen: 'SignUp' | 'Login') {
    navigation.navigate(screen);
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <StatusBar translucent backgroundColor='transparent' />
      {/* <PermissionsRequest /> */}
      <View className='flex-1 justify-between'>
        <View className='flex-1 relative'>
          <View className='flex-1 items-center justify-center mx-16'>
            <StyledFastImage
              source={require('assets/images/logo-primary.webp')}
              className='w-full h-[85px]'
              resizeMode={FastImage.resizeMode.contain}
            />
            <VersionInfo />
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
          <Button className='mb-4' onPress={() => handleButtonPress('SignUp')}>
            Create Account
          </Button>
          <Button
            variant='primary-outlined'
            onPress={() => handleButtonPress('Login')}>
            Log In
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default WelcomeScreen;
