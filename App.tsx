import './global.css'
import 'react-native-reanimated';
import 'react-native-gesture-handler';
import './src/utils/BackHandlerPatch'; // Fix BackHandler compatibility issue

import React, { useEffect, useState } from 'react';
import {
  StatusBar,
  ActivityIndicator,
  View,
  AppState,
  Linking,
  LogBox
} from 'react-native';
import { Provider } from 'react-redux';
// import BootSplash from 'react-native-bootsplash';
import { enableFreeze } from 'react-native-screens';
import NetInfo from '@react-native-community/netinfo';
import { QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import useUser from '@store/user';
import useFieldLinkAuth from '@store/link';
import { COLORS } from 'lib/colors';
import { getAccessToken, clearUserCredentials } from 'lib/utils/user';
import store from '@store/redux/store';
import useToggle from 'hooks/useToggle';
import Offline from 'components/offline';
import { APP_LINKING } from 'lib/linking';
import { getProfile } from 'services/user';
import ToastContainer from 'components/toast';
import RootContainer from 'navigation/container';
import { NAVIGATION_THEME } from 'lib/nav-theme';
import { secureStorage } from 'lib/storage/secure';
import { StorageConfig } from 'lib/config/storage';
import { queryClient } from 'lib/utils/query-client';
import { navigationRef } from 'lib/utils/navigation';
import crashlytics from '@react-native-firebase/crashlytics';

import {
  configureReanimatedLogger,
  ReanimatedLogLevel
} from 'react-native-reanimated';

import { AppToastProvider } from '@app/walletFeature/wallet/common/components/AppToast/AppToast';
import { AppModalProvider } from '@app/walletFeature/wallet/common/components';
import useDeeplinkStore from 'store/deeplink';

configureReanimatedLogger({
  level: ReanimatedLogLevel.warn,
  strict: false
});

enableFreeze();

function App() {
  const setUser = useUser(state => state.setUser);
  const setFieldLinkAuth = useFieldLinkAuth(state => state.setFieldLinkAuth);
  const [initializing, setInitializing] = useState(true);
  const [hasNetConnection, setHasNetConnection] = useState(true);
  const [navigationReady, toggleNavigationReady] = useToggle(false);
  const {
    pendingDeeplink,
    setPendingDeeplink,
    consumeDeeplink,
    isLoadingDeeplinkReel,
    setIsLoadingDeeplinkReel,
    setIsLoadingDeeplinkPost
  } = useDeeplinkStore();
  const [deeplinkLoading, setDeeplinkLoading] = useState(false);
  const lastHandledReelId = React.useRef<string | null>(null);

  LogBox.ignoreAllLogs();

  if (!__DEV__) {
    ErrorUtils.setGlobalHandler(error => {
      crashlytics().recordError(error);
    });
  }

  useEffect(() => {
    const init = async () => {
      const accessToken = getAccessToken();

      if (accessToken) {
        try {
          const res = await getProfile();

          if (res.success && res.data) {
            setUser(res.data);
          }
        } catch {
          clearUserCredentials();
        }
      }
    };

    init().finally(() => setInitializing(false));
  }, []);

  // useEffect(() => {
  //   (async () => {
  //     if (navigationReady && !initializing) {
  //       console.log('BootSplash hide');
  //       await BootSplash.hide({ fade: true });
  //     }
  //   })();
  // }, [navigationReady, initializing]);

  useEffect(() => {
    // Handle initial URL when app starts
    const handleInitialURL = async () => {
      try {
        const initialURL = await Linking.getInitialURL();
        console.log('Initial URL:', initialURL);

        if (initialURL) {
          handleURL(initialURL);
        }
      } catch (error) {
        console.error('Error getting initial URL:', error);
      }
    };

    // Handle URL when app is already running
    const handleURL = async (url: string) => {
      console.log('Handling URL_________:', url);

      // Handle OAuth URLs (login/register)
      if (
        url.startsWith('alemx://login/') ||
        url.startsWith('alemx://register/')
      ) {
        console.log('Found OAuth URL, setting fieldLinkAuth:', url);
        setFieldLinkAuth(url);
        return;
      }

      // Handle Reels universal link
      if (url.includes('alemx.app.link/reels/')) {
        const urlParts = url.split('/');
        const reelId = urlParts[urlParts.length - 1];

        if (
          reelId &&
          reelId !== 'reels' &&
          lastHandledReelId.current !== reelId
        ) {
          lastHandledReelId.current = reelId;
          console.log('Found reel ID from URL:', reelId);
          setPendingDeeplink({ type: 'reel', reelId });
        }
      }

      // Handle alemx:// URLs
      if (url.startsWith('alemx://reels/')) {
        const urlParts = url.split('/');
        const reelId = urlParts[urlParts.length - 1];
        if (
          reelId &&
          reelId !== 'reels' &&
          lastHandledReelId.current !== reelId
        ) {
          lastHandledReelId.current = reelId;
          console.log('Found reel ID from alemx:// URL:', reelId);
          setPendingDeeplink({ type: 'reel', reelId });
        }
      }
      // ✅ Handle Post universal link
      if (url.includes('alemx.app.link/post/')) {
        const urlParts = url.split('/');
        const postId = urlParts[urlParts.length - 1];

        if (postId) {
          console.log('Found post ID from URL:', postId);
          setPendingDeeplink({ type: 'post', postId });
        }
      }

      // ✅ Handle Post custom scheme
      if (url.startsWith('alemx://post/')) {
        const urlParts = url.split('/');
        const postId = urlParts[urlParts.length - 1];

        if (postId) {
          console.log('Found post ID from alemx:// URL:', postId);
          setPendingDeeplink({ type: 'post', postId });
        }
      }
    };

    // Set up URL listener
    const subscription = Linking.addEventListener('url', ({ url }) => {
      console.log('URL event received:', url);
      handleURL(url);
    });

    // Handle app state changes
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        // Check for latest URL when app becomes active
        setTimeout(async () => {
          try {
            const url = await Linking.getInitialURL();
            if (url) {
              console.log('App became active, checking URL:', url);
              handleURL(url);
            }
          } catch (error) {
            console.error('Error checking URL on app state change:', error);
          }
        }, 400);
      }
    };

    const appStateSub = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    // Handle initial URL
    handleInitialURL();

    return () => {
      subscription.remove();
      appStateSub.remove();
    };
  }, [setPendingDeeplink, lastHandledReelId]);

  useEffect(() => {
    if (!pendingDeeplink || !navigationReady) return;

    // Reel deeplink handling
    if (pendingDeeplink.type === 'reel') {
      console.log(
        'Navigation ready, processing pending deeplink for reel ID:',
        pendingDeeplink.reelId
      );

      if (
        !pendingDeeplink.reelId ||
        typeof pendingDeeplink.reelId !== 'string'
      ) {
        console.error('Invalid reelId in deeplink:', pendingDeeplink.reelId);
        consumeDeeplink();
        return;
      }

      setDeeplinkLoading(true);
      setIsLoadingDeeplinkReel(true);

      setTimeout(() => {
        try {
          if (navigationRef.isReady() && navigationRef.current) {
            console.log(
              'Navigating to reels with specific reel at top:',
              pendingDeeplink.reelId
            );
            navigationRef.reset({
              index: 0,
              routes: [
                {
                  name: 'BottomTabs',
                  params: {
                    screen: 'ReelsStack',
                    params: {
                      screen: 'Reels',
                      params: {
                        addReelAtTop: pendingDeeplink.reelId,
                        fromDeeplink: true
                      }
                    }
                  }
                }
              ]
            });
            consumeDeeplink();
          } else {
            console.warn('Navigation not ready yet for Reels');
            consumeDeeplink();
          }
        } catch (error) {
          console.error('Navigation error for Reels:', error);
          consumeDeeplink();
        } finally {
          setDeeplinkLoading(false);
        }
      }, 1000);
    }

    // Post deeplink handling
    if (pendingDeeplink.type === 'post') {
      console.log(
        'Navigation ready, navigating to PostDetail:',
        pendingDeeplink.postId
      );

      if (
        !pendingDeeplink.postId ||
        typeof pendingDeeplink.postId !== 'string'
      ) {
        console.error('Invalid postId in deeplink:', pendingDeeplink.postId);
        consumeDeeplink();
        return;
      }

      setDeeplinkLoading(true);
      setIsLoadingDeeplinkPost(true);

      setTimeout(() => {
        try {
          if (navigationRef.isReady() && navigationRef.current) {
            navigationRef.navigate('Post', {
              postId: pendingDeeplink.postId,
              fromDeeplink: true
            });
            consumeDeeplink();
          } else {
            console.warn('Navigation not ready yet for PostDetail');
            consumeDeeplink();
          }
        } catch (error) {
          console.error('Navigation error for PostDetail:', error);
          consumeDeeplink();
        } finally {
          setDeeplinkLoading(false);
        }
      }, 1000);
    }
  }, [
    pendingDeeplink,
    navigationReady,
    consumeDeeplink,
    setIsLoadingDeeplinkReel,
    setIsLoadingDeeplinkPost
  ]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setHasNetConnection(!!state.isConnected);
    });

    return () => unsubscribe();
  }, []);

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView className='flex-1'>
          <SafeAreaProvider>
            <AppToastProvider>
              <AppModalProvider>
                <NavigationContainer
                  ref={navigationRef}
                  linking={APP_LINKING}
                  theme={NAVIGATION_THEME}
                  onReady={toggleNavigationReady}>
                  <BottomSheetModalProvider>
                    <StatusBar
                      backgroundColor={COLORS.primaryBg}
                      barStyle='light-content'
                    />
                    {(deeplinkLoading || isLoadingDeeplinkReel) && (
                      <>
                        <StatusBar
                          backgroundColor='black'
                          barStyle='light-content'
                        />
                        <View
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            zIndex: 9999,
                            backgroundColor: 'rgba(0,0,0,0.7)',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}>
                          <ActivityIndicator size='large' color='white' />
                        </View>
                      </>
                    )}
                    {!initializing && (
                      <>
                        {hasNetConnection && <RootContainer />}
                        {!hasNetConnection && (
                          <Offline setHasNetConnection={setHasNetConnection} />
                        )}
                        <ToastContainer padding='px-4' />
                      </>
                    )}
                  </BottomSheetModalProvider>
                </NavigationContainer>
              </AppModalProvider>
            </AppToastProvider>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </Provider>
  );
}

export default App;
