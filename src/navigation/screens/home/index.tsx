import React, {
  useRef,
  useState,
  useCallback,
} from 'react';
import { View, ViewToken } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomePost from './post';
import HomeWidgets from './widgets';
import HomePageStories from './stories';
import { POSTS_DATA } from 'lib/constants/posts';
import AttentionButton from 'components/attention-button';
import type { PostType } from 'types/services/post';


function HomeScreen() {
  const [visibleItems, setVisibleItems] = useState<string[]>([]);

  const renderPost = useCallback(({ item }: { item: PostType }) => {
    return (
      <HomePost
        post={item}
        inView={visibleItems.includes(item.id)}
      />
    );
  }, [visibleItems]);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      const visibleItemIds = viewableItems
        .filter(({ isViewable }) => isViewable)
        .map(({ item }) => item.id);
      
      setVisibleItems(visibleItemIds);
    }
  ).current;

  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      <View className='flex-1 min-w-full min-h-full'>
        <FlashList
          data={POSTS_DATA}
          renderItem={renderPost}
          estimatedItemSize={508}
          showsVerticalScrollIndicator={false}
          viewabilityConfig={{
            itemVisiblePercentThreshold: 80,
            minimumViewTime: 1000,
          }}
          extraData={visibleItems}
          onViewableItemsChanged={onViewableItemsChanged}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListHeaderComponent={() => (
            <>
              <HomePageStories />
              <HomeWidgets />
              <View className='mx-3'>
                <AttentionButton />
              </View>
            </>
          )}
          ListHeaderComponentStyle={{ flex: 1, marginBottom: 20 }}
          ItemSeparatorComponent={() => <View className='w-full h-5' />}
        />
      </View>
    </SafeAreaView>
  );
}

export default HomeScreen;
