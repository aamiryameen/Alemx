import React, { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Modal,
  Platform,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';
import axios from 'axios';
import LoadingModal from 'components/modals/loading';
import SocialButton from 'components/social-button';
import useUser from 'store/user';
import { useNavigation } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';
import { setUserCredentials } from 'lib/utils/user';
import { BASE_URL } from '@env';
import { UserConfig } from 'services/user/config';
import { showErrorToast } from 'lib/utils/toast';

const TwitterSignInButton = ({ authType }: { authType: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [webViewVisible, setWebViewVisible] = useState(false);
  const [authUrl, setAuthUrl] = useState<string | null>(null);
  const setUser = useUser(state => state.setUser);
  const navigation =
    useNavigation<RootStackScreenProps<'AuthStack'>['navigation']>();

  const handleRegister = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(
        `https://api-dev.alemx.com/user/oauth-redirect-url`,
        { params: { provider: 'twitter', purpose: authType } },
      );
      const redirectUrl = response.data;
      setAuthUrl(redirectUrl);
      setWebViewVisible(true);
    } catch (error) {
      console.error('Error fetching Twitter auth URL:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWebViewNavigationStateChange = async (navState: any) => {
    console.log(
      JSON.stringify(
        { message: `navState: ${JSON.stringify(navState)}` },
        null,
        2,
      ),
    );
    const { url } = navState;
    console.log('url: ' + url);

    if (url.startsWith('alemx://register')) {
      console.log('start reg');

      setWebViewVisible(false);

      const parts = url.replace('alemx://register/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0];
        const tempSession = parts[1];
        console.log('userId reg:' + userId);
        console.log('tempSession reg:' + tempSession);
        await twitterRegister(userId, tempSession);
      } else {
        showErrorToast(`Unexpected URL format: ${url}`);
      }
    }

    if (url.startsWith('alemx://login')) {
      setWebViewVisible(false);

      const parts = url.replace('alemx://login/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0];
        const tempSession = parts[1];
        console.log('userId log:' + userId);
        console.log('tempSession log:' + tempSession);
        await twitterLogin(userId, tempSession);
      } else {
        showErrorToast(`Unexpected URL format: ${url}`);
      }
    }
  };

  const twitterRegister = async (user_id: string, access_token: string) => {
    try {
      const response = await axios.post<any>(
        `${BASE_URL}${UserConfig.oauthRegister}`,
        {
          user_id: user_id,
          provider: 'twitter',
        },
        {
          headers: {
            't-access-token': access_token,
          },
        },
      );

      const res = response.data;
      const newAccessToken = response.headers?.['x-token'];

      if (newAccessToken) {
        setUserCredentials({
          access_token: newAccessToken,
        });
      }

      if (res && res.success && res.data) {
        setUser(res.data);

        navigation.navigate('FillProfile', {
          profileData: {
            nickname: res.data?.nickname ?? '',
            username: res.data?.username ?? '',
            birthdate: res.data?.birthdate ?? '',
            gender: res.data?.gender ?? '',
            profile_photo: res.data?.profile_photo ?? '',
          },
        });
      }

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('Axios error:', error.response?.data || error.message);
      } else {
        console.error('Unknown error:', error);
      }
      return null;
    }
  };

  const twitterLogin = async (user_id: string, access_token: string) => {
    try {
      const response = await axios.post<any>(
        `${BASE_URL}${UserConfig.oauthLogin}`,
        {
          user_id: user_id,
          provider: 'twitter',
        },
        {
          headers: {
            't-access-token': access_token,
          },
        },
      );

      const res = response.data;
      const newAccessToken = response.headers?.['x-token'];

      if (newAccessToken) {
        setUserCredentials({
          access_token: newAccessToken,
        });
      }

      if (res && res.data && res.success) {
        setUser(res.data);
      } else {
        showErrorToast('Unable to login right now');
      }
    } catch (error) {
      // @ts-ignore
      const errorMessage = error?.response?.data.error;
      showErrorToast(errorMessage);
    }
  };

  return (
    <View className="ml-3">
      {isLoading && <LoadingModal />}
      <SocialButton
        onPress={handleRegister}
        iconClassName="w-6 h-6"
        source={require('assets/images/twitter.png')}
      />
      {webViewVisible && authUrl && (
        <Modal visible={webViewVisible} animationType="slide">
          <WebView
            source={{ uri: authUrl }}
            onNavigationStateChange={handleWebViewNavigationStateChange}
            onError={syntheticEvent => {
              const { nativeEvent } = syntheticEvent;
              console.error('WebView error:', nativeEvent);
            }}
            startInLoadingState
          />
        </Modal>
      )}
    </View>
  );
};

export default TwitterSignInButton;
