import 'react-native-reanimated';
import 'react-native-gesture-handler';

import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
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

import {
  configureReanimatedLogger,
  ReanimatedLogLevel
} from 'react-native-reanimated';

import { AppToastProvider } from '@app/walletFeature/wallet/common/components/AppToast/AppToast';
import { AppModalProvider } from '@app/walletFeature/wallet/common/components';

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
        await BootSplash.hide({ fade: true });
      }
    })();
  }, [navigationReady, initializing]);

  // useEffect(() => {
  //   if (IS_IOS) return;

  //   async function fetchInstallReferrer() {
  //     try {
  //       const referrer = await DeviceInfo.getInstallReferrer();

  //       if (!!referrer && referrer.length < 10) {
  //         secureStorage.set(StorageConfig.installReferrer, referrer);
  //       }
  //     } catch (error) {
  //       console.error('Error fetching install referrer:', error);
  //     }
  //   };

  //   fetchInstallReferrer();
  // }, []);

  useEffect(() => {
    const unsubscribe = branch.subscribe(async ({ error, params }) => {
      if (error) {
        console.log('Error from Branch: ' + error);
        return;
      }

      const nonBranchLink = params?.['+non_branch_link'] as string;

      if (nonBranchLink) {
        const splittedLink = nonBranchLink?.split('/');
        const referralCode = splittedLink[splittedLink.length - 1];
        secureStorage.set(StorageConfig.installReferrer, referralCode!);
        return;
      }

      const referralCode = params?.referral_code as string;

      if (referralCode) {
        if (referralCode?.includes('?')) {
          const splittedReferralCode = referralCode?.split('?');
          secureStorage.set(
            StorageConfig.installReferrer,
            splittedReferralCode?.[0]!
          );
        } else {
          secureStorage.set(StorageConfig.installReferrer, referralCode!);
        }
      }

      const reelId = params?.reel_id as string;

      if (reelId) {
        console.log('Branch: Navigating to reel with ID:', reelId);
        navigationRef.navigate('BottomTabs', {
          screen: 'ReelsStack',
          params: {
            screen: 'ReelView',
            params: { reelId }
          }
        });
        return;
      }
    });

    return () => unsubscribe?.();
  }, []);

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
