import React, { useMemo } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import useUser from 'store/user';
import { COLORS } from 'lib/colors';
import AuthStack from 'navigation/stacks/auth';
import BottomTabs from 'navigation/bottom-tabs';
import StoriesScreen from 'navigation/screens/stories';
import AddPostScreen from 'navigation/screens/add-post';
import MyProfileScreen from 'navigation/screens/my-profile';
import FillProfileScreen from 'navigation/screens/fill-profile';
import WatchAndEarnScreen from 'navigation/screens/watch-and-earn';
import ProfileFilledScreen from 'navigation/screens/profile-filled';
import type { RootStackParamList } from 'types/navigation';
  

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootContainer() {
  const user = useUser(state => state.user);

  const initialRouteName = useMemo(() => {
    return user ? 'BottomTabs' : 'AuthStack';
  }, [user]);

  return (
    <Stack.Navigator
      initialRouteName={initialRouteName}
      screenOptions={{
        headerShown: false,
        navigationBarColor: COLORS.primaryBg
      }}
    >
      {!user && (
        <>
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
        </>
      )}
      <Stack.Screen
        name='BottomTabs'
        component={BottomTabs}
      />
      <Stack.Group
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name='WatchAndEarn'
          component={WatchAndEarnScreen}
        />
        <Stack.Screen
          name='AddPost'
          component={AddPostScreen}
        />
        <Stack.Screen
          name='Stories'
          component={StoriesScreen}
        />
        <Stack.Screen
          name='MyProfile'
          component={MyProfileScreen}
        />
      </Stack.Group>
    </Stack.Navigator>
  );
}

export default RootContainer;
