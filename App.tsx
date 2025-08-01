import 'react-native-reanimated';
import 'react-native-gesture-handler';

import React, { useEffect, useState } from 'react';
import { StatusBar, ActivityIndicator, View, AppState } from 'react-native';
import { Provider } from 'react-redux';
import branch from 'react-native-branch';
import BootSplash from 'react-native-bootsplash';
import { enableFreeze } from 'react-native-screens';
import NetInfo from '@react-native-community/netinfo';
import { QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import useUser from '@store/user';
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
  const [initializing, setInitializing] = useState(true);
  const [hasNetConnection, setHasNetConnection] = useState(true);
  const [navigationReady, toggleNavigationReady] = useToggle(false);
  const { pendingDeeplink, setPendingDeeplink, consumeDeeplink } =
    useDeeplinkStore();
  const [deeplinkLoading, setDeeplinkLoading] = useState(false);
  const lastHandledReelId = React.useRef<string | null>(null);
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

  useEffect(() => {
    (async () => {
      if (navigationReady && !initializing) {
        console.log('BootSplash hide');
        await BootSplash.hide({ fade: true });
      }
    })();
  }, [navigationReady, initializing]);

  useEffect(() => {
    // branch.initSession is not needed; initialization is automatic in the SDK
    const unsubscribe = branch.subscribe(async ({ error, params }) => {
      setTimeout(() => {
        if (error) {
          console.log('Error from Branch: ' + error);
          return;
        }

        console.log('Branch params received:', JSON.stringify(params, null, 2));

        let reelId = params?.reel_id;
        if (
          !reelId &&
          params?.data &&
          typeof params.data === 'object' &&
          'reel_id' in params.data
        ) {
          reelId = params.data.reel_id;
          console.log('Extracted reelId from params.data.reel_id:', reelId);
        }

        if (reelId && lastHandledReelId.current !== String(reelId)) {
          lastHandledReelId.current = String(reelId);
          console.log(
            'Branch: Found reelId, setting it as a pending deeplink:',
            reelId
          );
          setPendingDeeplink({ reelId: String(reelId) });
        }
      }, 400);
    });
    console.log(unsubscribe);

    branch.getLatestReferringParams().then(params => {
      console.log('Branch getLatestReferringParams:', params);
      let reelId = params?.reel_id;
      if (
        !reelId &&
        params?.data &&
        typeof params.data === 'object' &&
        'reel_id' in params.data
      ) {
        reelId = params.data.reel_id;
        console.log(
          'Extracted reelId from params.data.reel_id (initial):',
          reelId
        );
      }
      if (reelId && lastHandledReelId.current !== String(reelId)) {
        lastHandledReelId.current = String(reelId);
        console.log(
          'Branch (initial): Found reelId, setting it as a pending deeplink:',
          reelId
        );
        setPendingDeeplink({ reelId: String(reelId) });
      }
    });

    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        setTimeout(() => {
          branch.getLatestReferringParams().then(params => {
            console.log('Branch getLatestReferringParams (AppState):', params);
            let reelId = params?.reel_id;
            if (
              !reelId &&
              params?.data &&
              typeof params.data === 'object' &&
              'reel_id' in params.data
            ) {
              reelId = params.data.reel_id;
              console.log(
                'Extracted reelId from params.data.reel_id (AppState):',
                reelId
              );
            }
            if (reelId && lastHandledReelId.current !== String(reelId)) {
              lastHandledReelId.current = String(reelId);
              console.log(
                'Branch (AppState): Found reelId, setting it as a pending deeplink:',
                reelId
              );
              setPendingDeeplink({ reelId: String(reelId) });
            }
          });
        }, 400);
      }
    };
    const appStateSub = AppState.addEventListener(
      'change',
      handleAppStateChange
    );

    return () => {
      unsubscribe?.();
      appStateSub.remove();
    };
  }, [setPendingDeeplink, lastHandledReelId]);

  useEffect(() => {
    if (pendingDeeplink && navigationReady) {
      console.log(
        'Navigation ready, processing pending deeplink for reel ID:',
        pendingDeeplink.reelId
      );
      setDeeplinkLoading(true);
      setTimeout(() => {
        if (navigationRef.isReady && navigationRef.isReady()) {
          navigationRef.navigate('BottomTabs', {
            screen: 'ReelsStack',
            params: {
              screen: 'ReelView',
              params: { reelId: pendingDeeplink.reelId }
            }
          });
          consumeDeeplink();
        } else {
          console.warn('Navigation is not ready yet, skipping navigate');
        }
        setDeeplinkLoading(false);
      }, 1000);
    }
  }, [pendingDeeplink, navigationReady, consumeDeeplink]);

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
                    {deeplinkLoading && (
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
                        <ToastContainer />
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
