import React, { useState } from 'react';
import { useMMKVString } from 'react-native-mmkv';
import {
  appleAuth,
  AppleRequestResponse,
} from '@invertase/react-native-apple-authentication';
import { useNavigation } from '@react-navigation/native';

import useUser from 'store/user';
import { showErrorToast } from 'lib/utils/toast';
import { StorageConfig } from 'lib/config/storage';
import SocialButton from 'components/social-button';
import LoadingModal from 'components/modals/loading';
import { oauthLogin, oauthRegister } from 'services/user';
import type { RootStackScreenProps } from 'types/navigation';


interface Props {
  authType: 'login' | 'register';
}

function AppleSignInButton({ authType }: Props) {
  const [loading, setLoading] = useState(false);
  const setUser = useUser(state => state.setUser);
  const navigation = useNavigation<RootStackScreenProps<'AuthStack'>['navigation']>();

  const [savedAppleIdEmail, setSavedAppleIdEmail] = useMMKVString(StorageConfig.appleIdEmail);
  const [savedAppleIdUsername, setSavedAppleIdUsername] = useMMKVString(StorageConfig.appleIdUsername);

  async function handleAppleIDPress() {
    try {
      const appleResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
      });

      if (!appleResponse.identityToken || !appleResponse.authorizationCode) {
        showErrorToast('Apple Sign-In failed');

        return;
      }

      if (appleResponse?.fullName?.givenName && appleResponse.fullName?.familyName) {
        const username = `${appleResponse.fullName?.givenName} ${appleResponse.fullName?.familyName}`
        setSavedAppleIdUsername(username);
      }

      if (appleResponse?.email) {
        setSavedAppleIdEmail(appleResponse.email);
      }

      setLoading(true);

      if (authType === 'login') {
        await handleOAuthAppleLogin(appleResponse);
      }

      if (authType === 'register') {
        await handleOAuthAppleRegister(appleResponse);
      }
    } catch {
      setLoading(false);
    }
  }

  async function handleOAuthAppleLogin(appleResponse: AppleRequestResponse) {
    if (!appleResponse) return;

    try {
      const res = await oauthLogin({
        idToken: appleResponse.identityToken!,
        data: {
          provider: 'apple',
          authorization_code: appleResponse.authorizationCode,
          user_id: appleResponse.user,
        },
      });

      setLoading(false);

      if (res && res.data && res.success) {
        setUser(res.data);
      } else {
        showErrorToast('Unable to login right now');
      }

    } catch (error) {
      // @ts-ignore
      const errorMessage = error?.response?.data.error;

      setLoading(false);
      showErrorToast(errorMessage);
    }
  }

  async function handleOAuthAppleRegister(appleResponse: AppleRequestResponse) {
    if (!appleResponse) return;

    try {
      const username = `${appleResponse.fullName?.givenName} ${appleResponse.fullName?.familyName}`;

      const data = {
        email: appleResponse.email || savedAppleIdEmail || '',
        phone: '',
        photo: '',
        provider: 'apple',
        user_id: appleResponse.user,
        username: username || '',
        authorization_code: appleResponse.authorizationCode,
      } as const;
  
      const res = await oauthRegister({
        data,
        idToken: appleResponse.identityToken!,
      });
  
      setLoading(false);
  
      if (res && res.success && res.data) {
        setUser(res.data);
  
        navigation.navigate('FillProfile', {
          profileData: {
            nickname: res.data?.nickname || '',
            username: username || savedAppleIdUsername || '',
            birthdate: res.data?.birthdate ?? '',
            gender: res.data?.gender ?? '',
            profile_photo: res.data?.profile_photo ?? '',
          },
        });
      } else  {
        showErrorToast('Unable to register right now');
      }
    } catch (error) {
       // @ts-ignore
      const errorMessage = error?.response?.data.error;

      setLoading(false);
      showErrorToast(errorMessage);
    }
  }

  return (
    <>
      {loading && <LoadingModal />}
      <SocialButton
        onPress={handleAppleIDPress}
        iconClassName='w-[22px] h-[26px]'
        source={require('assets/images/apple.png')}
      />
    </>
  );
}

export default AppleSignInButton;
