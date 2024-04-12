import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import OTPScreen from 'navigation/screens/otp';
import LoginScreen from 'navigation/screens/login';
import SignUpScreen from 'navigation/screens/sign-up';
import WelcomeScreen from 'navigation/screens/welcome';
import type { AuthStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<AuthStackParamList>();

function AuthStack() {
  return (
    <Stack.Navigator
      initialRouteName='Welcome'
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name='Welcome'
        component={WelcomeScreen}
      />
      <Stack.Screen
        name='Login'
        component={LoginScreen}
      />
      <Stack.Screen
        name='SignUp'
        component={SignUpScreen}
      />
      <Stack.Screen
        name='OTP'
        component={OTPScreen}
      />
    </Stack.Navigator>
  );
}

export default AuthStack;
