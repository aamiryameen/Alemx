import React from 'react';
import { View } from 'react-native';

import GoogleButton from './google';
import Toast from 'react-native-toast-message';
import SocialButton from 'components/social-button';


interface Props {
  authType: 'login' | 'register';
}

function SocialLoginContainer({ authType }: Props) {
  function handleAppleIDPress() {
    Toast.show({
      type: 'info',
      text1: 'Under the development',
    });
  }
  return (
    <View className='flex-row items-center justify-center'>
      <SocialButton
        onPress={handleAppleIDPress}
        iconClassName='w-[22px] h-[26px]'
        source={require('assets/images/apple.png')}
      />
      <GoogleButton authType={authType} />
    </View>
  );
}

export default SocialLoginContainer;
