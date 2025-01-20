import React, { useEffect, useState } from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';
import axios from 'axios';
import LoadingModal from 'components/modals/loading';
import useUser from 'store/user';
import { useNavigation } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';
import { getAccessToken, setUserCredentials } from 'lib/utils/user';
import { BASE_URL } from '@env';
import { UserConfig } from 'services/user/config';
import { showErrorToast } from 'lib/utils/toast';
import IconButton from 'components/icon-button';
import TwitterBtn from 'assets/svgs/twitter-btn.svg';
import { twitterLogin } from 'services/user/twitter-auth';
import { oauthLogin, oauthRegister } from 'services/user';

const TwitterSignInButtonIOS = ({ authType }: { authType: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [webViewVisible, setWebViewVisible] = useState(false);
  const [authUrl, setAuthUrl] = useState<string | null>(null);
  const setUser = useUser(state => state.setUser);
  const navigation =
    useNavigation<RootStackScreenProps<'AuthStack'>['navigation']>();
  const fieldLinkAuth = useUser(state => state.fieldLinkAuth);
  const clearFieldLinkAuth = useUser(state => state.clearFieldLinkAuth);

  useEffect(() => {
    if (fieldLinkAuth.startsWith('alemx://')) {
      setWebViewVisible(false);
      handleWebViewNavigationStateChange();
    }
  }, [fieldLinkAuth]);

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

  const handleWebViewNavigationStateChange = async () => {
    if (fieldLinkAuth.startsWith('alemx://register')) {
      const parts = fieldLinkAuth.replace('alemx://register/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0] as string;
        const tempSession = parts[1] as string;

        try {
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
        } catch (error) {
          // @ts-ignore
          const errorMessage = error?.response?.data.error;

          // setLoading(false);
          showErrorToast(errorMessage);
        } finally {
          clearFieldLinkAuth();
        }
      } else {
        showErrorToast(`Unexpected URL format: ${fieldLinkAuth}`);
      }
    }

    if (fieldLinkAuth.startsWith('alemx://login')) {
      setWebViewVisible(false);

      const parts = fieldLinkAuth.replace('alemx://login/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0];
        const tempSession = parts[1];

        // @ts-ignore
        // await twitterLogin(userId, tempSession, setUser);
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
        showErrorToast(`Unexpected URL format: ${fieldLinkAuth}`);
      }
    }
  };

  return (
    <View className="ml-3 flex-row">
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
            onNavigationStateChange={() => {}}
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

export default TwitterSignInButtonIOS;
