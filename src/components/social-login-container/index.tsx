import React from 'react';
import { View } from 'react-native';

import GoogleButton from './google';
import SocialButton from 'components/social-button';


function SocialLoginContainer() {
  return (
    <View className='flex-row items-center justify-center'>
      <SocialButton
        iconClassName='w-[22px] h-[26px]'
        source={require('../../../assets/images/apple.png')}
      />
      <GoogleButton />
    </View>
  );
}

export default SocialLoginContainer;
