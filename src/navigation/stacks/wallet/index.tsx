import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import WalletScreen from 'navigation/screens/wallet';
import type { WalletStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<WalletStackParamList>();

function WalletStack() {
  return (
    <Stack.Navigator
      initialRouteName='Wallet'
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name='Wallet'
        component={WalletScreen}
      />
    </Stack.Navigator>
  );
}

export default WalletStack;
