import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ReelsScreen from 'navigation/screens/reels';
import type { ReelsStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<ReelsStackParamList>();

function ReelsStack() {
  return (
    <Stack.Navigator
      initialRouteName='Reels'
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name='Reels'
        component={ReelsScreen}
      />
    </Stack.Navigator>
  );
}

export default ReelsStack;
