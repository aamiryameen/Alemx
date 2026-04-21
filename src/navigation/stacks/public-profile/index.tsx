import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ScreenHeader from 'components/screen-header';
import GalleryScreen from 'navigation/screens/gallery';
import PublicProfileScreen from 'navigation/screens/public-profile';
import PublicFollowersScreen from 'navigation/screens/public-followers';
import PublicFollowingsScreen from 'navigation/screens/public-followings';
import type { PublicProfileStackParamList } from 'types/navigation';


const Stack = createNativeStackNavigator<PublicProfileStackParamList>();

function PublicProfileStack() {
  return (
    <Stack.Navigator initialRouteName='Profile'>
      <Stack.Screen
        name='Profile'
        component={PublicProfileScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name='Followings'
        component={PublicFollowingsScreen}
        options={{
          header: () => <ScreenHeader title='Followings' />
        }}
      />
      <Stack.Screen
        name='Followers'
        component={PublicFollowersScreen}
        options={{
          header: () => <ScreenHeader title='Followers' />
        }}
      />
      <Stack.Screen
        name='ImageGallery'
        component={GalleryScreen}
        options={{
          headerShown: false,
          animation: 'fade',
          gestureEnabled: false,
        }}
      />
    </Stack.Navigator>
  );
}

export default PublicProfileStack;
