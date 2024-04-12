import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from 'navigation/screens/home';
import type { HomeStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<HomeStackParamList>();

function HomeStack() {
  return (
    <Stack.Navigator
      initialRouteName='Home'
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name='Home'
        component={HomeScreen}
      />
    </Stack.Navigator>
  );
}

export default HomeStack;
