import React from 'react';
import Toast from 'react-native-toast-message';
// import { appleAuth } from '@invertase/react-native-apple-authentication';

import SocialButton from 'components/social-button';


function AppleSignInButton() {
  async function handleAppleIDPress() {
    Toast.show({
      type: 'info',
      text1: 'Under the development',
    });

    // try {
    //   const appleAuthRequestResponse = await appleAuth.performRequest({
    //     requestedOperation: appleAuth.Operation.LOGIN,
    //     requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
    //   });

    //   if (!appleAuthRequestResponse.identityToken) {
    //     console.log('Apple Sign-In failed - no identify token returned');
    //   }

    //   console.log(appleAuthRequestResponse);
    // } catch (error) {
    //   console.log(error);
    // }
  }

  return (
    <SocialButton
      onPress={handleAppleIDPress}
      iconClassName='w-[22px] h-[26px]'
      source={require('assets/images/apple.png')}
    />
  );
}

export default AppleSignInButton;
