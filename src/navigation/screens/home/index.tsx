import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeWidgets from './widgets';
import HomePageStories from './stories';
import AttentionButton from 'components/attention-button';
import ProfilePosts from 'components/profile-posts';
import StarsNotice from 'components/stars-notice';

import useFeedPosts from 'services/posts/get-feed-posts';

function HomeScreen() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useFeedPosts();

  const ref = useRef<FlashList<''> | null>(null)

  const [posts, setPosts] = useState<any[]>([]);
  const [isOpenStartNotice, setIsOpenStarsNotice] = useState(false);

  const postsData = useMemo(() => {
    if (data) {
      return data.pages.flatMap(page => page.posts.data);
    }
    return [];
  }, [data]);

  useEffect(() => {
    if (postsData.length > 0) {
      setPosts(postsData);
    }
  }, [postsData]);

  const loadMorePosts = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  function handleScrollToIndex(index: number) {
    ref?.current?.scrollToIndex({
      index,
      animated: true,
    });
  }

  const toggleFeedLike = useCallback(
    (postId: number) => {
      const updatedPosts = posts.map(post =>
        post.id === postId
          ? {
              ...post,
              is_liked: !post.is_liked,
              total_likes: post.is_liked
                ? post.total_likes - 1
                : post.total_likes + 1
            }
          : post
      );
      setPosts(updatedPosts);
    },
    [posts]
  );

  const toggleFeedSavePost = useCallback(
    (postId: number) => {
      const updatedPosts = posts.map(post =>
        post.id === postId
          ? {
              ...post,
              is_saved: !post.is_saved
            }
          : post
      );
      setPosts(updatedPosts);
    },
    [posts]
  );

  const toggleFeedFollow = useCallback(
    (postId: number) => {
      const updatedPosts = posts.map(post =>
        post.id === postId
          ? {
              ...post,
              profile_data: {
                ...post.profile_data,
                is_followed: !post.profile_data.is_followed
              }
            }
          : post
      );
      setPosts(updatedPosts);
    },
    [posts]
  );

  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      <FlashList
        data={posts}
        estimatedItemSize={200}
        ref={ref}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item, index }) => (
          <View className='px-4'>
            <ProfilePosts
              item={item}
              refetch={() => {}}
              isFeed
              handleScrollToIndex={() => handleScrollToIndex(index)}
              toggleFeedLike={toggleFeedLike}
              toggleFeedSavePost={toggleFeedSavePost}
              toggleFeedFollow={toggleFeedFollow}
            />
          </View>
        )}
        ListFooterComponent={<View />}
        ListHeaderComponent={
          <View className='mx-3'>
            <HomePageStories />
            <HomeWidgets />
            <AttentionButton />
          </View>
        }
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.5}
      />
      <StarsNotice
        isOpen={isOpenStartNotice}
        setIsOpen={setIsOpenStarsNotice}
      />
    </SafeAreaView>
  );
}

export default HomeScreen;
