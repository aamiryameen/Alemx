import React, { useMemo } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import HomeStoryCard from './story';
import { STORIES } from 'lib/constants/stories';
import type { RootStackScreenProps } from 'types/navigation';


function HomePageStories() {
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const stories = useMemo(() => {
    return STORIES.map(storyItem => ({
      id: storyItem.children[0]?.id,
      source: storyItem.children[0]?.source!,
      parentId: storyItem.id,
    }));
  }, []);

  function handleStoryPress(id: number) {
    navigation.navigate('Stories', {
      id,
    });
  }

  return (
    <>
      <View className='flex-row w-full space-x-3'>
        {stories.map((story) => (
          <View key={story.id} className='flex-1 w-1/3'>
            <HomeStoryCard
              id={`${story.id}`}
              source={story.source}
              onPress={() => handleStoryPress(story.parentId)}
            />
          </View>
        ))}
      </View>
    </>
  );
}

export default HomePageStories;
