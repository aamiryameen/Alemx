import 'react-native-reanimated'
import 'react-native-gesture-handler'
// In App.js in a new project
import "./global.css"
import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { createStaticNavigation, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BootSplash from 'react-native-bootsplash';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AuthStack from "navigation/stacks/auth";


BootSplash.hide({ fade: true });

function HomeScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text className="text-xl font-bold text-primary">
        Welcome to Nativewind!
      </Text>
    </View>
  );
}

function ProfileScreen() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Text>Profile Screen</Text>
    </View>
  );
}
const MyTabs = createBottomTabNavigator({
  screens: {
    Home: HomeScreen,
    Profile: ProfileScreen
  }
});

const RootStack = createNativeStackNavigator({
  screens: {
    bootomTabs: MyTabs
  }
});

const Navigation = createStaticNavigation(RootStack);

export default function App() {
  return(
    <NavigationContainer>
      <AuthStack/>
    </NavigationContainer>
  )
}
