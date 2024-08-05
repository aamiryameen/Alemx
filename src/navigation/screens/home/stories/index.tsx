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
    <View className='flex-1 min-w-[2px] min-h-[2px] pl-3'>
      <FlashList
        data={STORIES}
        renderItem={renderStory}
        estimatedItemSize={HOME_STORY_CARD_HEIGHT}
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
      />
    </View>
  );
}

export default HomePageStories;
