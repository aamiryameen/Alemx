import React, {
  useMemo,
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import HomeWidgets from './widgets';
import HomePageStories from './stories';
import AttentionButton from 'components/attention-button';
import ProfilePosts from 'components/profile-posts';
import StarsNotice from 'components/stars-notice';

import { showSuccessToast } from 'lib/utils/toast';

import useFeedPosts from 'services/posts/get-feed-posts';
import AdPost from 'components/ad-post';
import { campaignView } from 'services/adv/campaign-view';
import useFeedStories, {
  StoryItemData
} from 'services/stories/get-feed-stories';
import { refetchNewFeed } from 'services/posts/refetch-new-feed';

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
  const [posts, setPosts] = useState<Record<string, any>>({});
  const [isOpenStartNotice, setIsOpenStarsNotice] = useState(false);
  const [activeIdAdv, setActiveIdAdv] = useState<number | null>(null);
  const viewedAdsRef = useRef(new Set<number>());
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { data: storiesData, refetch: refetchStories } = useFeedStories();

  const postsData = useMemo(() => {
    if (data) {
      const postsMap: Record<string, any> = {};
      let totalPosts = 0;
      data.pages.forEach((page, pageIndex) => {
        if (page.data && page.data.posts) {
          page.data.posts.forEach((post: any) => {
            postsMap[post.id] = post;
            totalPosts++;
          });
        }
      });
      return postsMap;
    }
    return {};
  }, [data]);

  useEffect(() => {
    if (Object.keys(postsData).length > 0) {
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

  const toggleFeedLike = useCallback((postId: number) => {
    setPosts(prevPosts => ({
      ...prevPosts,
      [postId]: {
        ...prevPosts[postId],
        is_liked: !prevPosts[postId].is_liked,
        total_likes: prevPosts[postId].is_liked
          ? prevPosts[postId].total_likes - 1
          : prevPosts[postId].total_likes + 1
      }
    }));
  }, []);

  const toggleFeedRepost = useCallback((postId: number) => {
    setPosts(prevPosts => ({
      ...prevPosts,
      [postId]: {
        ...prevPosts[postId],
        total_reposts: prevPosts[postId].total_reposts + 1
      }
    }));
  }, []);

  const toggleFeedComents = useCallback((postId: number) => {
    setPosts(prevPosts => ({
      ...prevPosts,
      [postId]: {
        ...prevPosts[postId],
        total_comments: prevPosts[postId].total_comments + 1
      }
    }));
  }, []);

  const toggleFeedSavePost = useCallback((postId: number) => {
    setPosts(prevPosts => ({
      ...prevPosts,
      [postId]: {
        ...prevPosts[postId],
        is_saved: !prevPosts[postId].is_saved
      }
    }));
  }, []);

  const toggleFeedFollow = useCallback((postId: number) => {
    setPosts(prevPosts => ({
      ...prevPosts,
      [postId]: {
        ...prevPosts[postId],
        profile_data: {
          ...prevPosts[postId].profile_data,
          is_followed: !prevPosts[postId].profile_data.is_followed
        }
      }
    }));
  }, []);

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

  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    const adPost = viewableItems.find((item: any) => item.item.is_ads);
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

  async function handleRefetchNewFeed() {
    try {
      await refetchNewFeed();
      refetch();
      refetchStories();
    } catch (e) {
      console.log('Error refetch new feed: ' + e);
    }
  }

  useEffect(() => {
    refetchStories();
  }, []);

  useFocusEffect(
    useCallback(() => {
      refetch();
      refetchStories();
    }, [])
  );
  const sortedPosts = useMemo(() => {
    return Object.values(posts).sort(
      (a, b) => new Date(b.created).getTime() - new Date(a.created).getTime()
    );
  }, [posts]);

  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      <FlashList
        data={sortedPosts}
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
                handleScrollToIndex={() => {
                  handleScrollToIndex(index);
                }}
                toggleFeedLike={toggleFeedLike}
                toggleFeedSavePost={toggleFeedSavePost}
                toggleFeedFollow={toggleFeedFollow}
                toggleFeedRepost={toggleFeedRepost}
                toggleFeedComents={toggleFeedComents}
              />
            )}
          </View>
        )}
        ListFooterComponent={<View />}
        ListHeaderComponent={
          <View className='mx-3 mb-2'>
            <HomePageStories
              data={
                storiesData as {
                  data: StoryItemData[];
                }
              }
            />
            <HomeWidgets />
            <AttentionButton />
          </View>
        }
        onEndReached={loadMorePosts}
        onEndReachedThreshold={0.5}
        // onViewableItemsChanged={onViewableItemsChanged}
        // viewabilityConfig={viewabilityConfig}
        // viewabilityConfigCallbackPairs={
        //   useRef([{ viewabilityConfig, onViewableItemsChanged }]).current
        // }
        // scrollEnabled={!activeIdAdv}
        onRefresh={handleRefetchNewFeed}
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
