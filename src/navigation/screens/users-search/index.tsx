import React, {
  useMemo,
  useState,
  useCallback,
  useDeferredValue,
  useEffect,
  useRef
} from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import useSearchUsers from 'services/user/use-search-users';
import SearchedUser from 'navigation/screens/users-search/user';
import useSavedSearchResults from 'services/user/use-saved-search';
import useSearchPosts from 'services/posts/get-search-posts';

import SearchBar from 'components/ui/search-bar';
import ScreenHeader from 'components/screen-header';
import ProfilePosts from 'components/profile-posts';
import TextSecondary from 'components/typography/text-secondary';
import { showErrorToast } from 'lib/utils/toast';

import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';

import type { SearchedUserType } from 'types/services/user';
import type { RootStackScreenProps } from 'types/navigation';
// icons feed search
import PostsIcon from 'assets/svgs/search-feed/posts.svg';
import UsersIcon from 'assets/svgs/search-feed/people.svg';
import ReelsIcon from 'assets/svgs/search-feed/reels-play.svg';
import VideosIcon from 'assets/svgs/search-feed/video.svg';
import Filters from './filters';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import SortBottomSheet from './bottomSheetFilter/sort-bottom-sheet';
import LocationBottomSheet from './bottomSheetFilter/location-bottom-sheet';
import TypeBottomSheet from './bottomSheetFilter/type-bottom.sheet';
import DateBottomSheet from './bottomSheetFilter/date-bottom-sheet';

function UsersSearchScreen({ route }: RootStackScreenProps<'UsersSearch'>) {
  const hashtag = route?.params?.hashtag;
  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);
  const [activeTab, setActiveTab] = useState<
    'all' | 'reels' | 'posts' | 'people' | 'videos'
  >(hashtag ? 'posts' : 'all');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const sheetRef = useRef<BottomSheetModal>(null);
  const {
    data: savedUsersData,
    isLoading: savedUsersLoading,
    error: savedUsersError
  } = useSavedSearchResults();
  const {
    data: searchedUsersData,
    isLoading: usersLoading,
    error: searchUsersError,
    refetch: refetchUsers
  } = useSearchUsers(searchValue);

  const [searchTextPosts, setSearchTextPosts] = useState(hashtag || '');
  const searchPostsValue = useDeferredValue(searchTextPosts);

  const {
    data,
    isLoading: isLoadingPosts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetchSearchPosts,
    error: searchPostsError
  } = useSearchPosts(searchPostsValue);

  const tabs = [
    {
      title: 'All',
      value: 'all',
      icon: null,
      onPress: () => setActiveTab('all')
    },
    {
      title: 'Reels',
      value: 'reels',
      icon: <ReelsIcon />,
      onPress: () => setActiveTab('reels')
    },
    {
      title: 'Posts',
      value: 'posts',
      icon: <PostsIcon />,
      onPress: () => setActiveTab('posts')
    },
    {
      title: 'People',
      value: 'people',
      icon: <UsersIcon />,
      onPress: () => setActiveTab('people')
    },
    {
      title: 'Videos',
      value: 'videos',
      icon: <VideosIcon />,
      onPress: () => setActiveTab('videos')
    }
  ];

  const [filterActive, setFilterActive] = useState({
    sortBy: 'Relevance',
    sortByDate: 'Anytime',
    sortByLocations: 'Global',
    filterByType: 'Everyone'
  });

  useEffect(() => {
    if (searchUsersError) {
      console.log('Search users error:', searchUsersError);
      const errorMessage =
        searchUsersError.message || 'Failed to search users. Please try again.';
      setSearchError(errorMessage);
      showErrorToast(errorMessage);
    } else if (savedUsersError) {
      console.log('Saved users error:', savedUsersError);
      const errorMessage =
        savedUsersError.message || 'Failed to load saved users.';
      setSearchError(errorMessage);
      showErrorToast(errorMessage);
    } else if (searchPostsError) {
      console.log('Search posts error:', searchPostsError);
      const errorMessage =
        searchPostsError.message || 'Failed to search posts. Please try again.';
      showErrorToast(errorMessage);
    } else {
      setSearchError(null);
    }
  }, [searchUsersError, savedUsersError, searchPostsError]);

  useEffect(() => {
    if (searchText) {
      setIsSearching(true);
      const timer = setTimeout(() => {
        setIsSearching(false);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setIsSearching(false);
    }
  }, [searchText]);

  const users = useMemo(() => {
    // if (searchValue) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat() || [];
    // } else {
    //   return (
    //     savedUsersData?.data?.users?.slice(0, SAVED_SEARCH_USERS_LIMIT) || []
    //   );
    // }
  }, [searchedUsersData, savedUsersData, searchValue]);

  const renderUser = useCallback(
    ({ item }: { item: SearchedUserType }) => <SearchedUser user={item} />,
    []
  );

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleSearchPostsChange = useCallback((newValue: string) => {
    setSearchTextPosts(newValue);
  }, []);

  const handleRetry = useCallback(() => {
    if (activeTab === 'people') {
      refetchUsers();
    } else {
      refetchSearchPosts();
    }
  }, [activeTab, refetchUsers, refetchSearchPosts]);

  const isLoading =
    usersLoading || savedUsersLoading || isLoadingPosts || isSearching;

  const postsData = useMemo(() => {
    if (data) {
      return data.pages.flatMap(page => (page as any).posts?.data || []);
    }
    return [];
  }, [data]);
  const [posts, setPosts] = useState<any[]>([]);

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

  const toggleFeedComents = useCallback(
    (postId: number) => {
      const updatedPosts = posts.map(post =>
        post.id === postId
          ? {
              ...post,
              total_comments: post.total_comments + 1
            }
          : post
      );
      setPosts(updatedPosts);
    },
    [posts]
  );
  const sortBottomSheetRef = useRef<BottomSheetModal>(null);
  const dateBottomSheetRef = useRef<BottomSheetModal>(null);
  const locationBottomSheetRef = useRef<BottomSheetModal>(null);
  const typeBottomSheetRef = useRef<BottomSheetModal>(null);
  const handleShowBottomSheet = useCallback(
    (type: 'sort' | 'date' | 'location' | 'type') => {
      sheetRef.current?.dismiss();
      switch (type) {
        case 'sort':
          sheetRef.current?.dismiss();
          sortBottomSheetRef.current?.present();
          break;
        case 'date':
          sheetRef.current?.dismiss();
          dateBottomSheetRef.current?.present();
          break;
        case 'location':
          sheetRef.current?.dismiss();
          locationBottomSheetRef.current?.present();
          break;
        case 'type':
          sheetRef.current?.dismiss();
          typeBottomSheetRef.current?.present();
          break;
      }
    },
    []
  );
  const renderEmptyState = useCallback(() => {
    if (searchError) {
      return (
        <View className='flex-1 justify-center items-center px-4'>
          <Text className='font-inter font-normal text-base text-gray-5 text-center mb-4'>
            {searchError}
          </Text>
          <TouchableOpacity
            className='px-6 py-3 bg-blue-8 rounded-lg'
            onPress={handleRetry}
            activeOpacity={0.7}>
            <Text className='font-inter font-medium text-sm text-white'>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (!!searchValue && users.length === 0 && !isLoading) {
      return (
        <View className='flex-1 justify-center items-center px-4'>
          <Text className='font-inter font-normal text-base text-gray-5 text-center mb-2'>
            No users found for "{searchValue}"
          </Text>
          <Text className='font-inter font-normal text-sm text-gray-5 text-center'>
            Try searching with different keywords
          </Text>
        </View>
      );
    }

    if (!searchValue && users.length === 0 && !isLoading) {
      return (
        <View className='flex-1 justify-center items-center px-4'>
          <Text className='font-inter font-normal text-base text-gray-5 text-center mb-2'>
            Start typing to search for users
          </Text>
          <Text className='font-inter font-normal text-sm text-gray-5 text-center'>
            Your recent searches will appear here
          </Text>
        </View>
      );
    }

    return null;
  }, [searchError, searchValue, users.length, isLoading, handleRetry]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Search' />
      <View className='flex-1'>
        <View className='mx-3 mb-2'>
          {activeTab === 'people' ? (
            <SearchBar
              value={searchText}
              handleValueChange={handleSearchValueChange}
              onPressFilter={() => sheetRef.current?.present()}
            />
          ) : (
            <SearchBar
              value={searchTextPosts}
              handleValueChange={handleSearchPostsChange}
              onPressFilter={() => sheetRef.current?.present()}
            />
          )}
        </View>
        <View className='px-4 mt-1 mb-3'>
          <ScrollView
            horizontal
            className='flex-row p-0 bg-transparent'
            contentContainerStyle={{
              gap: 10
            }}
            showsHorizontalScrollIndicator={false}>
            {tabs.map(tab => (
              <TouchableOpacity
                key={tab.value}
                className={`${
                  activeTab === tab.value ? 'bg-gray-4' : 'bg-transparent'
                } rounded-xl`}
                onPress={tab.onPress}>
                <View className='flex-row gap-2 items-center py-2 px-3'>
                  {tab.icon &&
                    React.cloneElement(tab.icon, {
                      color: activeTab === tab.value ? '#fff' : '#6366f1'
                    })}
                  <Text
                    className={`font-inter text-[15px] font-medium mt-0 ml-0 ${
                      activeTab === tab.value ? 'text-white' : 'text-gray-5'
                    }`}>
                    {tab.title}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View className='mt-3 h-[1px] bg-gray-4' />
        </View>
        {activeTab === 'people' && (
          <>
            {isLoading && (
              <View className='flex-1 justify-center items-center'>
                <ActivityIndicator size='large' color='#6366f1' />
                <Text className='font-inter font-normal text-sm text-gray-5 mt-2'>
                  {isSearching ? 'Searching...' : 'Loading...'}
                </Text>
              </View>
            )}

            {!isLoading && (
              <>
                {users.length > 0 ? (
                  <FlashList
                    data={users}
                    renderItem={renderUser}
                    estimatedItemSize={69}
                    extraData={searchValue}
                    bounces={false}
                    showsVerticalScrollIndicator={false}
                    ListHeaderComponent={() => (
                      <View className='px-4'>
                        <Text className='font-inter font-semibold text-base text-white mb-2 px-1'>
                          People
                        </Text>
                      </View>
                    )}
                    ListFooterComponent={() => undefined}
                    keyExtractor={item => item.id.toString()}
                    onEndReached={() => {
                      if (
                        searchedUsersData?.pages &&
                        searchedUsersData.pages.length > 0
                      ) {
                      }
                    }}
                    onEndReachedThreshold={0.5}
                  />
                ) : (
                  renderEmptyState()
                )}
              </>
            )}
          </>
        )}

        {activeTab === 'posts' && (
          <>
            {isLoadingPosts ? (
              <View className='flex-1 justify-center items-center'>
                <ActivityIndicator size='large' color='#6366f1' />
                <Text className='font-inter font-normal text-sm text-gray-5 mt-2'>
                  Searching posts...
                </Text>
              </View>
            ) : posts.length > 0 ? (
              <FlashList
                data={posts}
                estimatedItemSize={200}
                extraData={searchPostsValue}
                keyExtractor={item => item.id.toString()}
                ListHeaderComponent={() => (
                  <View className='px-4'>
                    <Text className='font-inter font-semibold text-base text-white mb-2 px-1'>
                      Posts
                    </Text>
                  </View>
                )}
                renderItem={({ item }) => (
                  <View className='px-4'>
                    <ProfilePosts
                      item={item}
                      refetch={() => {}}
                      isFeed
                      toggleFeedSavePost={toggleFeedSavePost}
                      toggleFeedFollow={toggleFeedFollow}
                      toggleFeedLike={toggleFeedLike}
                      toggleFeedComents={toggleFeedComents}
                    />
                  </View>
                )}
                ListFooterComponent={
                  isFetchingNextPage ? (
                    <View className='py-4'>
                      <ActivityIndicator size='small' color='#6366f1' />
                    </View>
                  ) : undefined
                }
                onEndReached={loadMorePosts}
                onEndReachedThreshold={0.5}
              />
            ) : (
              <View className='flex-1 justify-center items-center px-4'>
                <TextSecondary className='text-center'>
                  {searchPostsValue
                    ? 'No posts found'
                    : 'Start typing to search posts'}
                </TextSecondary>
              </View>
            )}
          </>
        )}
      </View>
      <Filters
        sheetRef={sheetRef}
        filterActive={filterActive}
        handleShowBottomSheet={handleShowBottomSheet}
        setFilterActive={setFilterActive}
      />
      <SortBottomSheet
        sheetRef={sortBottomSheetRef}
        filterRef={sheetRef}
        setFilterActive={setFilterActive}
        filterActive={filterActive}
      />
      <DateBottomSheet
        sheetRef={dateBottomSheetRef}
        filterRef={sheetRef}
        setFilterActive={setFilterActive}
        filterActive={filterActive}
      />
      <LocationBottomSheet
        sheetRef={locationBottomSheetRef}
        filterRef={sheetRef}
        setFilterActive={setFilterActive}
        filterActive={filterActive}
      />
      <TypeBottomSheet
        sheetRef={typeBottomSheetRef}
        setFilterActive={setFilterActive}
        filterActive={filterActive}
        filterRef={sheetRef}
      />
    </SafeAreaView>
  );
}

export default UsersSearchScreen;
