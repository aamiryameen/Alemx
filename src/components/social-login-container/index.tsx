import React from 'react';
import { View } from 'react-native';

import GoogleButton from './google';
import SocialButton from 'components/social-button';


function SocialLoginContainer() {
  return (
    <View className='flex-row items-center justify-center'>
      <SocialButton
        source={require('../../../assets/images/apple.png')}
        iconClassName='w-[22px] h-[26px]'
      />
      <GoogleButton />
      <SocialButton
        source={require('../../../assets/images/facebook.png')}
      />
      <SocialButton
        className='mx-3'
        source={require('../../../assets/images/instagram.png')}
      />
      <SocialButton
        source={require('../../../assets/images/twitter.png')}
        iconClassName='w-5 h-5'
      />
    </View>
  );
}

export default SocialLoginContainer;
