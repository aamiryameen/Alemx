import React, { useCallback } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import HomeStoryCard from './story';
import { STORIES, Story } from 'lib/constants/stories';
import { HOME_STORY_CARD_HEIGHT } from 'lib/constants/home-utils';


function HomePageStories() {
  const renderStory = useCallback(({ item }: { item: Story }) => {
    return <HomeStoryCard count={item.count} id={item.id} source={item.source} />;
  }, []);

  return (
    <View className='pl-3'>
      <FlashList
        data={STORIES}
        renderItem={renderStory}
        estimatedItemSize={HOME_STORY_CARD_HEIGHT}
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
        ItemSeparatorComponent={() => <View className='w-2 h-full' />}
      />
    </View>
  );
}

export default HomePageStories;
