import React, { useCallback, useRef, useState } from 'react';
import { Dimensions, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeWidgets from './widgets';
import HomePageStories from './stories';
import AttentionButton from 'components/attention-button';
import useFeedPosts from 'services/posts/get-feed-posts';
import ProfilePosts from 'components/profile-posts';
import LoadingModal from 'components/modals/loading';
import StarsNotice from 'components/stars-notice';

function HomeScreen() {
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetchFeedPosts
  } = useFeedPosts();
  const posts = data?.pages.flatMap(page => page.posts.data) || [];
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);
  const targetRef = useRef<View>(null);
  const scrollViewRef = useRef(null);
  const [isOpenStartNotice, setIsOpenStarsNotice] = useState(false);

  const handleAllRefetch = async () => {
    await refetchFeedPosts();
  };

  const loadMorePosts = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const handleScroll = (event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 20) {
      loadMorePosts();
    }
  };

  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      <ScrollView
        className='flex-1'
        bounces={false}
        ref={scrollViewRef}
        contentContainerStyle={{ paddingBottom: 0, marginBottom: 0 }}
        onScroll={handleScroll}
        scrollEventThrottle={16}>
        <View className='flex-1 mx-3'>
          <HomePageStories />
          <HomeWidgets />
        </View>
        <View className='mx-3 mt-[-10px]'>
          <AttentionButton />
        </View>
        <View className='px-4 mb-2 mt-4'>
          {posts?.map((item, index) => (
            <ProfilePosts
              key={index}
              item={item}
              activeMenuId={activeMenuId}
              setActiveMenuId={setActiveMenuId}
              refetch={handleAllRefetch}
              isFeed
            />
          ))}
          <View ref={targetRef} className='h-[5px]' />
        </View>
      </ScrollView>
      <StarsNotice
        isOpen={isOpenStartNotice}
        setIsOpen={setIsOpenStarsNotice}
      />
    </SafeAreaView>
  );
}

export default HomeScreen;
