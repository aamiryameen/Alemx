import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeHeader from 'components/home-header';
import HomeScreen from 'navigation/screens/home';
import type { HomeStackParamList } from 'types/navigation';
// import PostDetailsScreen from 'navigation/screens/post-details';
// import PostDetailsScreenHeader from 'navigation/screens/post-details/screen-header';


const Stack = createNativeStackNavigator<HomeStackParamList>();

function HomeStack() {
  return (
    <Stack.Navigator initialRouteName='Home'>
      <Stack.Screen
        name='Home'
        component={HomeScreen}
        options={{
          header: () => <HomeHeader />,
        }}
      />
      {/* <Stack.Screen
        name='PostDetails'
        component={PostDetailsScreen}
        options={{
          header: () => <PostDetailsScreenHeader />,
        }}
      /> */}
    </Stack.Navigator>
  );
}

export default HomeStack;
