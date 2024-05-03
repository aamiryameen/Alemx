import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MyProfileScreen from 'navigation/screens/my-profile';
import ChangeEmailStack from 'navigation/stacks/change-email';
import EditProfileScreen from 'navigation/screens/edit-profile';
import ChangePasswordStack from 'navigation/stacks/change-password';
import type { MyProfileStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<MyProfileStackParamList>();

function MyProfileStack() {
  return (
    <Stack.Navigator
      initialRouteName='Profile'
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name='Profile'
        component={MyProfileScreen}
      />
      <Stack.Screen
        name='EditProfile'
        component={EditProfileScreen}
      />
      <Stack.Screen
        name='ChangePasswordStack'
        component={ChangePasswordStack}
      />
      <Stack.Screen
        name='ChangeEmailStack'
        component={ChangeEmailStack}
      />
    </Stack.Navigator>
  );
}

export default MyProfileStack;
