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
import IconButton from 'components/icon-button';
import TwitterBtn from 'assets/svgs/twitter-btn.svg';
import { oauthLogin, oauthRegister } from 'services/user';
// import { APP_LINKING, getStoredURL } from 'lib/linking';

const TwitterSignInButtonAndorid = ({ authType }: { authType: string }) => {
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
        `${BASE_URL}${UserConfig.oauthRedirectUrl}`,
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
    const { url } = navState;

    if (url.startsWith('alemx://register')) {
      console.log('start reg');

      setWebViewVisible(false);

      const parts = url.replace('alemx://register/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0];
        const tempSession = parts[1];

        const data = {
          provider: 'twitter',
          user_id: userId,
        } as const;

        const res = await oauthRegister({
          //@ts-ignore
          data,
          idToken: tempSession!,
        });

        if (res && res.data && res.success) {
          setUser(res.data);
        } else {
          showErrorToast('Unable to login right now');
        }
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

        const data = {
          provider: 'twitter',
          user_id: userId,
        } as const;

        const res = await oauthLogin({
          // @ts-ignore
          data,
          idToken: tempSession!,
        });

        if (res && res.data && res.success) {
          setUser(res.data);
        } else {
          showErrorToast('Unable to login right now');
        }
      } else {
        showErrorToast(`Unexpected URL format: ${url}`);
      }
    }
  };

  return (
    <View className="ml-3">
      {isLoading && <LoadingModal />}
      <IconButton
        onPress={handleRegister}
        className="w-14 h-14 rounded-full items-center justify-center bg-dm-tertiary">
        <TwitterBtn />
      </IconButton>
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

export default TwitterSignInButtonAndorid;
