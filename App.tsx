import 'react-native-reanimated';
import 'react-native-gesture-handler';

import React, { useEffect } from 'react';
import { StatusBar } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';

import { COLORS } from 'lib/colors';
import useToggle from 'hooks/useToggle';
import ToastContainer from 'components/toast';
import RootContainer from 'navigation/container';

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.primaryBg,
  },
};

function App() {
  const [navigationReady, toggleNavigationReady] = useToggle(false);

  useEffect(() => {
    const init = async () => {
    };

    init().finally(async () => {
      if (navigationReady) {
        await BootSplash.hide({ fade: true });
      }
    });
  }, [navigationReady]);

  return (
    <GestureHandlerRootView className='flex-1'>
      <SafeAreaProvider>
        <NavigationContainer
          theme={theme}
          onReady={toggleNavigationReady}
        >
          <StatusBar
            backgroundColor={COLORS.primaryBg}
            barStyle='light-content'
          />
          <RootContainer />
          <ToastContainer />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
