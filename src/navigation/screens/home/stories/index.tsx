import React from 'react';
import { View } from 'react-native';
// import { FlashList } from '@shopify/flash-list';

import HomeStoryCard from './story';
import { STORIES } from 'lib/constants/stories';
// import { HOME_STORY_CARD_HEIGHT } from 'lib/constants/home-utils';


function HomePageStories() {
  // const renderStory = useCallback(({ item }: { item: Story }) => {
  //   return <HomeStoryCard count={item.count} id={item.id} source={item.source} />;
  // }, []);

  return (
    <View className='flex-row w-full space-x-3'>
      {STORIES.map((story) => (
        <View key={story.id} className='flex-1 w-1/3'>
          <HomeStoryCard
            count={story.count}
            id={`${story.id}`}
            source={story.source}
            // className={`${story.id === 1 ? 'mr-1.5' : story.id === 2 ? 'mx-1.5' : 'ml-1.5'}`}
          />
        </View>
      ))}
      {/* <FlashList
        data={STORIES}
        renderItem={renderStory}
        estimatedItemSize={HOME_STORY_CARD_HEIGHT}
        horizontal
        bounces={false}
        showsHorizontalScrollIndicator={false}
        ItemSeparatorComponent={() => <View className='w-2 h-full' />}
      /> */}
    </View>
  );
}

export default HomePageStories;
