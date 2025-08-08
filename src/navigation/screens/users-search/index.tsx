import React, {
  useMemo,
  useState,
  useCallback,
  useDeferredValue,
  useEffect
} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  ActivityIndicator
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
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';

import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';

import type { SearchedUserType } from 'types/services/user';
import type { RootStackScreenProps } from 'types/navigation';

function UsersSearchScreen({ route }: RootStackScreenProps<'UsersSearch'>) {
  const hashtag = route?.params?.hashtag;
  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);
  const [activeTab, setActiveTab] = useState<'users' | 'posts'>(
    hashtag ? 'posts' : 'users'
  );
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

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

  // Обробка помилок пошуку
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
    if (searchValue) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat() || [];
    } else {
      return (
        savedUsersData?.data?.users?.slice(0, SAVED_SEARCH_USERS_LIMIT) || []
      );
    }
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
    if (activeTab === 'users') {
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
        <View className='flex flex-row w-full px-4 mt-1 mb-3'>
          <TouchableOpacity
            className={`flex-1 justify-center items-center border-b h-8 ${
              activeTab === 'users' ? 'border-red-1' : 'border-transparent'
            }`}
            onPress={() => setActiveTab('users')}>
            <Text
              className={`font-inter text-xs font-normal  ${
                activeTab === 'users' ? 'opacity-100' : 'opacity-30'
              } text-white`}>
              Users
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`flex-1 justify-center items-center border-b h-8 ${
              activeTab === 'posts' ? 'border-red-1' : 'border-transparent'
            }`}
            onPress={() => setActiveTab('posts')}>
            <Text
              className={`font-inter text-xs font-normal ${
                activeTab === 'posts' ? 'opacity-100' : 'opacity-30'
              } text-white`}>
              Posts
            </Text>
          </TouchableOpacity>
        </View>
        <View className='mx-3 mb-2'>
          {activeTab === 'users' ? (
            <SearchBar
              value={searchText}
              handleValueChange={handleSearchValueChange}
              placeholder='Search users...'
            />
          ) : (
            <SearchBar
              value={searchTextPosts}
              handleValueChange={handleSearchPostsChange}
              placeholder='Search posts...'
            />
          )}
        </View>

        {activeTab === 'users' && (
          <View className='flex-1 min-w-[2px] min-h-[2px] mx-5'>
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
                    ItemSeparatorComponent={() => (
                      <View className='w-full h-[1px] bg-[#2B2E43]' />
                    )}
                    ListFooterComponent={() => undefined}
                    keyExtractor={item => item.id.toString()}
                    onEndReached={() => {
                      // Додаємо пагінацію для пошуку користувачів
                      if (
                        searchedUsersData?.pages &&
                        searchedUsersData.pages.length > 0
                      ) {
                        // Логіка завантаження наступної сторінки
                      }
                    }}
                    onEndReachedThreshold={0.5}
                  />
                ) : (
                  renderEmptyState()
                )}
              </>
            )}
          </View>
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
                renderItem={({ item, index }) => (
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
    </SafeAreaView>
  );
}

export default UsersSearchScreen;
