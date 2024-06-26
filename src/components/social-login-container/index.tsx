import React from 'react';
import { View } from 'react-native';

import GoogleButton from './google';
import SocialButton from 'components/social-button';


interface Props {
  authType: 'login' | 'register';
}

function SocialLoginContainer({ authType }: Props) {
  return (
    <View className='flex-row items-center justify-center'>
      <SocialButton
        iconClassName='w-[22px] h-[26px]'
        source={require('../../../assets/images/apple.png')}
      />
      <GoogleButton authType={authType} />
    </View>
  );
}

export default SocialLoginContainer;
