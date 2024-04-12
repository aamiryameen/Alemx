import React from 'react';
// import { Alert } from 'react-native';
// import { WEB_CLIENT_ID } from '@env';
// import { User, statusCodes, GoogleSignin } from '@react-native-google-signin/google-signin';

import SocialButton from 'components/social-button';


function GoogleButton() {
  // const [userInfo, setUserInfo] = useState<User | null>(null);

  // async function handleGoogleSignIn() {
  //   GoogleSignin.configure({
  //     webClientId: WEB_CLIENT_ID,
  //   });

  //   try {
  //     await GoogleSignin.hasPlayServices();
  //     const userInfo = await GoogleSignin.signIn();

  //     Alert.alert(
  //       'Welcome!',
  //       `Hey ${userInfo.user.name}`,
  //       [
  //         { text: 'Close' },
  //       ],
  //     );

  //     setUserInfo(userInfo);

  //   } catch (error: any) {
  //     if (error.code === statusCodes.SIGN_IN_CANCELLED) {
  //       console.log('cancelled')
  //     } else if (error.code === statusCodes.IN_PROGRESS) {
  //       console.log('sign in progress')
  //     } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
  //       console.log('play services not available or outdated')
  //     } else {
  //       console.log('some other error')
  //     }
  //   }
  // }

  return (
    <SocialButton
      // onPress={handleGoogleSignIn}
      className='mx-3'
      iconClassName='w-12 h-12'
      source={require('../../../../assets/images/google.png')}
    />
  );
}

export default GoogleButton;
