import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ChatsScreen from 'navigation/screens/chats';
import MessagesScreen from 'navigation/screens/messages';
import type { ChatsStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<ChatsStackParamList>();

function ChatsStack() {
  return (
    <Stack.Navigator
      initialRouteName='Chats'
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name='Chats'
        component={ChatsScreen}
      />
      <Stack.Screen
        name='Messages'
        component={MessagesScreen}
      />
    </Stack.Navigator>
  );
}

export default ChatsStack;
