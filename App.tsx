import 'react-native-reanimated';
import 'react-native-gesture-handler';
// import '@walletconnect/react-native-compat';

import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
// import { WagmiConfig } from 'wagmi';
// import {
//   Web3Modal,
//   createWeb3Modal,
//   defaultWagmiConfig,
// } from '@web3modal/wagmi-react-native';
// import { bsc, bscTestnet } from 'viem/chains';
import branch from 'react-native-branch';
import BootSplash from 'react-native-bootsplash';
import DeviceInfo from 'react-native-device-info';
import { useMMKVString } from 'react-native-mmkv';
import { enableFreeze } from 'react-native-screens';
import NetInfo from '@react-native-community/netinfo';
import { QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
// import { CoinbaseConnector } from '@web3modal/coinbase-wagmi-react-native';
// import { WALLET_CONNECT_PROJECT_ID } from '@env';

import useUser from '@store/user';
import { COLORS } from 'lib/colors';
// import {
//   COINBASE_ID,
//   METAMASK_ID,
//   TRUSTWALLET_ID,
//   WEB3_METADATA,
// } from 'lib/constants/wallet-connect';
import {
  IS_IOS,
  IS_ANDROID,
} from 'lib/constants/platform';
import {
  getAccessToken,
  clearUserCredentials,
} from 'lib/utils/user';
import useToggle from 'hooks/useToggle';
import Offline from 'components/offline';
import { APP_LINKING } from 'lib/linking';
import { getProfile } from 'services/user';
import ToastContainer from 'components/toast';
import RootContainer from 'navigation/container';
import { NAVIGATION_THEME } from 'lib/nav-theme';
import { StorageConfig } from 'lib/config/storage';
import { queryClient } from 'lib/utils/query-client';
import { navigationRef } from 'lib/utils/navigation';
import { Provider } from 'react-redux';
import store from 'store/redux/store';


enableFreeze();

// const chains = [bsc, bscTestnet];

// const coinbaseConnector = new CoinbaseConnector({
//   chains,
//   options: {
//     redirect: 'alemx://wallet',
//   },
// });

// export const wagmiConfig = defaultWagmiConfig({
//   chains,
//   projectId: WALLET_CONNECT_PROJECT_ID,
//   metadata: WEB3_METADATA,
//   extraConnectors: [coinbaseConnector],
// });

// createWeb3Modal({
//   projectId: WALLET_CONNECT_PROJECT_ID,
//   chains,
//   wagmiConfig,
//   includeWalletIds: [METAMASK_ID, TRUSTWALLET_ID, COINBASE_ID],
// });

function App() {
  const setUser = useUser(state => state.setUser);
  const [initializing, setInitializing] = useState(true);
  const [hasNetConnection, setHasNetConnection] = useState(true);
  const [navigationReady, toggleNavigationReady] = useToggle(false);
  const [_, setInstallReferrer] = useMMKVString(StorageConfig.installReferrer);

  useEffect(() => {
    const init = async () => {
      const accessToken = getAccessToken();

      if (accessToken) {
        try {
          const res = await getProfile();

          if (res.success && res.data) {
            setUser(res.data);
          }
        }
        catch {
          clearUserCredentials();
        }
      }
    }

    init().finally(() => setInitializing(false))
  }, []);

  useEffect(() => {
    (async () => {
      if (navigationReady && !initializing) {
        await BootSplash.hide({ fade: true });
      }
    })();
  }, [navigationReady, initializing]);

  useEffect(() => {
    if (IS_IOS) return;

    async function fetchInstallReferrer() {
      try {
        const referrer = await DeviceInfo.getInstallReferrer();

        if (!!referrer && referrer.length < 10) {
          setInstallReferrer(referrer);
        }
      } catch (error) {
        console.error('Error fetching install referrer:', error);
      }
    };

    fetchInstallReferrer();
  }, []);

  useEffect(() => {
    if (IS_ANDROID) return;

    const unsubscribe = branch.subscribe(async ({ error, params,  }) => {
      if (error) {
        console.log('Error from Branch: ' + error);

        return;
      }
    
      const referralCode = params?.['referral_code'] as string;

      if (referralCode) {
        setInstallReferrer(referralCode);

        console.log('Referral code retrieved:', referralCode);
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
            <NavigationContainer
              ref={navigationRef}
              linking={APP_LINKING}
              theme={NAVIGATION_THEME}
              onReady={toggleNavigationReady}
            >
              <BottomSheetModalProvider>
                <StatusBar
                  backgroundColor={COLORS.primaryBg}
                  barStyle='light-content'
                />
                {!initializing && (
                  <>
                    {hasNetConnection && <RootContainer />}
                    {!hasNetConnection && <Offline setHasNetConnection={setHasNetConnection} />}
                    <ToastContainer />
                  </>
                  // <WagmiConfig config={wagmiConfig}>
                  //   <RootContainer />
                  //   <Web3Modal />
                  //   <ToastContainer />
                  // </WagmiConfig>
                )}  
              </BottomSheetModalProvider>
            </NavigationContainer>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </QueryClientProvider>
    </Provider>
  );
}

export default App;
