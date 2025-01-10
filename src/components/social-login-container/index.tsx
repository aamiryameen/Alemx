import React from 'react';
import { View } from 'react-native';

import AppleSignInButton from './apple';
import GoogleSignInButton from './google';
import FacebookSignInButton from './facebook';
import { IS_IOS } from 'lib/constants/platform';
import TwitterSignInButton from './twitter';

interface Props {
  authType: 'login' | 'register';
}

function SocialLoginContainer({ authType }: Props) {
  return (
    <View className="flex-row items-center justify-center">
      {IS_IOS && <AppleSignInButton authType={authType} />}
      <GoogleSignInButton authType={authType} />
      <FacebookSignInButton authType={authType} />
      <TwitterSignInButton authType={authType} />
      {/* <TwitterSignInButton /> */}
    </View>
  );
}

export default SocialLoginContainer;
