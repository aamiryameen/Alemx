import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ReelsScreen from 'navigation/screens/reels';
import type { ReelsStackParamList } from 'types/navigation';
import LocationReelsScreen from 'navigation/screens/location-reels';

const Stack = createNativeStackNavigator<ReelsStackParamList>();

function ReelsStack() {
  return (
    <Stack.Navigator
      initialRouteName='Reels'
      screenOptions={{
        headerShown: false
      }}>
      <Stack.Screen name='Reels' component={ReelsScreen} />
      <Stack.Screen name='LocationReels' component={LocationReelsScreen} />
    </Stack.Navigator>
  );
}

export default ReelsStack;
