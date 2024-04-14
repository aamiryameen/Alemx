import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { COLORS } from 'lib/colors';
import AuthStack from 'navigation/stacks/auth';
import BottomTabs from 'navigation/bottom-tabs';
import AddPostScreen from 'navigation/screens/add-post';
import FillProfileScreen from 'navigation/screens/fill-profile';
import WatchAndEarnScreen from 'navigation/screens/watch-and-earn';
import ProfileFilledScreen from 'navigation/screens/profile-filled';
import type { RootStackParamList } from 'types/navigation';
  

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootContainer() {
  return (
    <Stack.Navigator
      initialRouteName='AuthStack'
      screenOptions={{
        headerShown: false,
        navigationBarColor: COLORS.primaryBg
      }}
    >
      <Stack.Screen
        name='AuthStack'
        component={AuthStack} 
      />
      <Stack.Screen
        name='FillProfile'
        component={FillProfileScreen}
      />
      <Stack.Screen
        name='ProfileFilled'
        component={ProfileFilledScreen}
      />
      <Stack.Screen
        name='BottomTabs'
        component={BottomTabs}
        options={{
          animation: 'none',
        }}
      />
      <Stack.Screen
        name='WatchAndEarn'
        component={WatchAndEarnScreen}
        options={{
          headerShown: false,
          animation: 'none',
        }}
      />
      <Stack.Screen
        name='AddPost'
        component={AddPostScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}

export default RootContainer;
