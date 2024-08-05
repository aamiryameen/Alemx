import React, {
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import { useWindowDimensions, View, ViewToken } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';

import HomePost from './post';
import {
  HOME_HEADER_HEIGHT,
  HOME_STORY_CARD_HEIGHT,
  HOME_LIST_HEADER_VERTICAL_MARGIN,
} from 'lib/constants/home-utils';
import HomeWidgets from './widgets';
import HomePageStories from './stories';
import { POSTS_DATA } from 'lib/constants/posts';
import AttentionButton from 'components/attention-button';
import type { PostType } from 'types/services/post';


function HomeScreen() {
  const tabBarHeight = useBottomTabBarHeight();
  const { height: windowHeight }  = useWindowDimensions();
  const [visibleItems, setVisibleItems] = useState<string[]>([]);

  const listHeaderHeight = useMemo(() => {
    return windowHeight - (HOME_LIST_HEADER_VERTICAL_MARGIN * 2) - HOME_HEADER_HEIGHT - 30 - tabBarHeight;
  }, [windowHeight, tabBarHeight]);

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
          bounces={false}
          showsVerticalScrollIndicator={false}
          viewabilityConfig={{
            itemVisiblePercentThreshold: 80,
            minimumViewTime: 1000,
          }}
          extraData={visibleItems}
          onViewableItemsChanged={onViewableItemsChanged}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListHeaderComponent={() => (
            <View style={{ height: listHeaderHeight }}>
              <View style={{ height: HOME_STORY_CARD_HEIGHT }}>
                <HomePageStories />
              </View>
              <View className='flex-1'>
                <HomeWidgets />
              </View>
              <View className='mx-3'>
                <AttentionButton />
              </View>
            </View>
          )}
          ListHeaderComponentStyle={{
            flex: 1,
            marginVertical: HOME_LIST_HEADER_VERTICAL_MARGIN,
          }}
          ItemSeparatorComponent={() => <View className='w-full h-5' />}
        />
      </View>
    </SafeAreaView>
  );
}

export default HomeScreen;
