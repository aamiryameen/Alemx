import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import type { StoriesStackParamList } from 'types/navigation';
import MyStoriesScreen from 'navigation/screens/my-stories';
import ScreenHeader from 'components/screen-header';
import BlockAccessStory from 'navigation/screens/block-access-story';

const Stack = createNativeStackNavigator<StoriesStackParamList>();

function StoryStack() {
  return (
    <Stack.Navigator initialRouteName="MyStoriesScreen">
      <Stack.Screen
        name="MyStoriesScreen"
        component={MyStoriesScreen}
        options={{
          header: () => <></>,
        }}
      />
      <Stack.Screen
        name="BlockAccessStory"
        //@ts-ignore
        component={BlockAccessStory}
        options={{
          header: () => <ScreenHeader title="Block access" />,
        }}
      />
    </Stack.Navigator>
  );
}

export default StoryStack;
