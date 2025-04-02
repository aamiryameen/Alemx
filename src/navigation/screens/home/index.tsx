import React, {
  useMemo,
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeWidgets from './widgets';
import HomePageStories from './stories';
import AttentionButton from 'components/attention-button';
import ProfilePosts from 'components/profile-posts';
import StarsNotice from 'components/stars-notice';

import { showSuccessToast } from 'lib/utils/toast';

import useFeedPosts from 'services/posts/get-feed-posts';
import AdPost from 'components/ad-post';
import { campaignView } from 'services/adv/campaign-view';
import { useNavigation } from '@react-navigation/native';

function HomeScreen() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading
  } = useFeedPosts();
  const ref = useRef<FlashList<''> | null>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [isOpenStartNotice, setIsOpenStarsNotice] = useState(false);
  const [activeIdAdv, setActiveIdAdv] = useState<number | null>(null);
  const viewedAdsRef = useRef(new Set<number>());
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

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
      animated: true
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

  const viewabilityConfig = useRef({
    minimumViewTime: 0,
    itemVisiblePercentThreshold: 75
  }).current;

  const handleSkipAds = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setActiveIdAdv(null);
  };

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    const adPost = viewableItems.find(item => item.item.is_ads);
    if (adPost) {
      const adId = adPost.item.id;

      if (!viewedAdsRef.current.has(adId)) {
        viewedAdsRef.current.add(adId);
        setActiveIdAdv(adId);
        handleScrollToIndex(adPost.index);

        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(async () => {
          setActiveIdAdv(null);
          timeoutRef.current = null;

          try {
            await campaignView(adId);
            showSuccessToast('You have successfully watched the ad');
          } catch (e) {
            console.log('Error watch adv: ' + e);
          }
        }, 10000);
      }
    }
  }, []);

  function handleRefresh() {
    refetch();
  }

  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      {/* <FlashList
        data={posts}
        estimatedItemSize={200}
        ref={ref}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item, index }) => (
          <View className='px-4'>
            {item?.is_ads ? (
              <AdPost
                item={item}
                setActiveIdAdv={setActiveIdAdv}
                handleSkipAds={handleSkipAds}
              />
            ) : (
              <ProfilePosts
                item={item}
                refetch={() => {}}
                isFeed
                handleScrollToIndex={() => handleScrollToIndex(index)}
                toggleFeedLike={toggleFeedLike}
                toggleFeedSavePost={toggleFeedSavePost}
                toggleFeedFollow={toggleFeedFollow}
              />
            )}
          </View>
        )}
        ListFooterComponent={<View />}
        ListHeaderComponent={
          <View className='mx-3 mb-2'>
            <HomePageStories />
            <HomeWidgets />
            <AttentionButton />
          </View>
        }
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        viewabilityConfigCallbackPairs={
          useRef([{ viewabilityConfig, onViewableItemsChanged }]).current
        }
        scrollEnabled={!activeIdAdv}
      /> */}
      <FlashList
        data={posts}
        estimatedItemSize={200}
        ref={ref}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item, index }) => (
          <View className='px-4'>
            {item?.is_ads ? (
              <AdPost
                item={item}
                setActiveIdAdv={setActiveIdAdv}
                handleSkipAds={handleSkipAds}
              />
            ) : (
              <ProfilePosts
                item={item}
                refetch={() => {}}
                isFeed
                handleScrollToIndex={() => handleScrollToIndex(index)}
                toggleFeedLike={toggleFeedLike}
                toggleFeedSavePost={toggleFeedSavePost}
                toggleFeedFollow={toggleFeedFollow}
              />
            )}
          </View>
        )}
        ListFooterComponent={<View />}
        ListHeaderComponent={
          <View className='mx-3 mb-2'>
            <HomePageStories />
            <HomeWidgets />
            <AttentionButton />
          </View>
        }
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        viewabilityConfigCallbackPairs={
          useRef([{ viewabilityConfig, onViewableItemsChanged }]).current
        }
        scrollEnabled={!activeIdAdv}
        onRefresh={refetch}
        refreshing={isLoading}
      />
      <StarsNotice
        isOpen={isOpenStartNotice}
        setIsOpen={setIsOpenStarsNotice}
      />
    </SafeAreaView>
  );
}

export default HomeScreen;
