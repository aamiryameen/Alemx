import React, { useEffect, useRef, useState } from 'react';

import { Modal, View } from 'react-native';
import { WebView } from 'react-native-webview';

import LoadingModal from 'components/modals/loading';
import useUser from 'store/user';
import { showErrorToast } from 'lib/utils/toast';
import IconButton from 'components/icon-button';
import TwitterBtn from 'assets/svgs/twitter-btn.svg';
import { oauthLogin, oauthRegister } from 'services/user';
import useFieldLinkAuth from 'store/link';
import { getOauthRedirectUrl } from 'services/user/oauth-redirect-url';

import type {
  OauthLoginReqData,
  OauthRegisterReqData
} from 'types/services/user';

const TwitterSignInButtonIOS = ({ authType }: { authType: string }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [webViewVisible, setWebViewVisible] = useState(false);
  const [authUrl, setAuthUrl] = useState<string | null>(null);
  const setUser = useUser(state => state.setUser);
  const fieldLinkAuth = useFieldLinkAuth(state => state.fieldLinkAuth);
  const clearFieldLinkAuth = useFieldLinkAuth(
    state => state.clearFieldLinkAuth
  );
  const webViewRef = useRef<WebView>(null);

  async function handleRegister() {
    setIsLoading(true);
    try {
      const response = await getOauthRedirectUrl(authType);
      const redirectUrl = response.data;
      setAuthUrl(redirectUrl);
      setWebViewVisible(true);
    } catch (error) {
      console.error('Error fetching Twitter auth URL:', error);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleWebViewNavigationStateChange() {
    if (fieldLinkAuth.startsWith('alemx://register')) {
      const parts = fieldLinkAuth.replace('alemx://register/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0] as string;
        const tempSession = parts[1] as string;

        try {
          const data = {
            provider: 'twitter',
            user_id: userId
          } as const;

          const res = await oauthRegister({
            data: data as OauthRegisterReqData,
            idToken: tempSession!
          });
          clearFieldLinkAuth();

          if (res && res.data && res.success) {
            setUser(res.data);
          } else {
            showErrorToast('Unable to login right now');
          }
        } catch (error) {
          showErrorToast('Unable to register right now');
        }
      }
    }

    if (fieldLinkAuth.startsWith('alemx://login')) {
      setWebViewVisible(false);

      const parts = fieldLinkAuth.replace('alemx://login/', '').split('/');

      if (parts.length === 2) {
        const userId = parts[0];
        const tempSession = parts[1];

        const data = {
          provider: 'twitter',
          user_id: userId
        } as const;

        const res = await oauthLogin({
          data: data as OauthLoginReqData,
          idToken: tempSession!
        });
        clearFieldLinkAuth();

        if (res && res.data && res.success) {
          setUser(res.data);
        } else {
          showErrorToast('Unable to login right now');
        }
      }
    }
  }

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

  useEffect(() => {
    if (fieldLinkAuth.startsWith('alemx://')) {
      setWebViewVisible(false);
      handleWebViewNavigationStateChange();
    }
  }, [fieldLinkAuth]);

  return (
    <View className='flex-row'>
      {isLoading && <LoadingModal />}
      <IconButton
        onPress={handleRegister}
        className='w-14 h-14 rounded-full items-center justify-center bg-dm-tertiary'>
        <TwitterBtn />
      </IconButton>
      {webViewVisible && authUrl && (
        <Modal visible={webViewVisible} animationType='slide'>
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
            cacheMode='LOAD_NO_CACHE'
            cacheEnabled={false}
          />
        </Modal>
      )}
    </View>
  );
};

export default TwitterSignInButtonIOS;
