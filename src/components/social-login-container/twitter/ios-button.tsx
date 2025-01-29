import React, { useEffect, useRef, useState } from 'react';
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
import { oauthLogin, oauthRegister } from 'services/user';
import useFieldLinkAuth from 'store/link';

const TwitterSignInButtonIOS = ({ authType }: { authType: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [webViewVisible, setWebViewVisible] = useState(false);
  const [authUrl, setAuthUrl] = useState<string | null>(null);
  const setUser = useUser(state => state.setUser);
  const navigation =
    useNavigation<RootStackScreenProps<'AuthStack'>['navigation']>();
  const fieldLinkAuth = useFieldLinkAuth(state => state.fieldLinkAuth);
  const clearFieldLinkAuth = useFieldLinkAuth(
    state => state.clearFieldLinkAuth,
  );
  const webViewRef = useRef<WebView>(null);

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

          showErrorToast(errorMessage);
        } finally {
          clearFieldLinkAuth();
        }
      }
    }

    if (fieldLinkAuth.startsWith('alemx://login')) {
      setWebViewVisible(false);

      const parts = fieldLinkAuth.replace('alemx://login/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0];
        const tempSession = parts[1];

        // @ts-ignore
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
      }
    }
  };

  const injectCustomSVGButton = `
  (function() {
    setTimeout(function() {
      // Создаем контейнер для кнопки
      const buttonContainer = document.createElement('div');
      buttonContainer.style.position = 'absolute';
      buttonContainer.style.top = '2.1px';
      buttonContainer.style.left = '1px';
      buttonContainer.style.zIndex = 1000;
      buttonContainer.style.width = '50px';
      buttonContainer.style.height = '50px';
      buttonContainer.style.borderRadius = '50%';
      buttonContainer.style.display = 'flex';
      buttonContainer.style.alignItems = 'center';
      buttonContainer.style.justifyContent = 'center';
      buttonContainer.style.cursor = 'pointer';

      buttonContainer.innerHTML = \`
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 6L6 18" stroke="black" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M6 6L18 18" stroke="black" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      \`;

      buttonContainer.addEventListener('click', function() {
        window.ReactNativeWebView.postMessage('customSVGButtonClicked');
      });

      document.body.appendChild(buttonContainer);
    }, 200);
  })();
`;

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
            ref={webViewRef}
            source={{ uri: authUrl }}
            onError={syntheticEvent => {
              const { nativeEvent } = syntheticEvent;
              console.error('WebView error:', nativeEvent);
            }}
            onLoadEnd={() => {
              webViewRef.current?.injectJavaScript(injectCustomSVGButton);
            }}
            onMessage={event => {
              if (event.nativeEvent.data === 'customSVGButtonClicked') {
                setWebViewVisible(false);
              }
            }}
            startInLoadingState
            cacheMode="LOAD_NO_CACHE"
            cacheEnabled={false}
          />
        </Modal>
      )}
    </View>
  );
};

export default TwitterSignInButtonIOS;
