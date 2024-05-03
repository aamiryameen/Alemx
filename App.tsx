import 'react-native-reanimated';
import 'react-native-gesture-handler';

import React, { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { QueryClientProvider } from '@tanstack/react-query';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';

import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import useToggle from 'hooks/useToggle';
import { APP_LINKING } from 'lib/linking';
import { getProfile } from 'services/user';
import ToastContainer from 'components/toast';
import RootContainer from 'navigation/container';
import { queryClient } from 'lib/utils/query-client';
import { clearUserCredentials, getAccessToken } from 'lib/utils/user';


const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.primaryBg,
  },
};

function App() {
  const setUser = useUser(state => state.setUser);
  const [initializing, setInitializing] = useState(true);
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
        }
        catch (error) {
          console.log(error)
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

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView className='flex-1'>
        <SafeAreaProvider>
          <NavigationContainer
            theme={theme}
            linking={APP_LINKING}
            onReady={toggleNavigationReady}
          >
            <BottomSheetModalProvider>
              <StatusBar
                backgroundColor={COLORS.primaryBg}
                barStyle='light-content'
              />
              {!initializing && <RootContainer />}  
            </BottomSheetModalProvider>
            <ToastContainer />
          </NavigationContainer>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}

export default App;
