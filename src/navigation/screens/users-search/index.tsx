import React, {
  useMemo,
  useState,
  useCallback,
  useDeferredValue,
  useEffect
} from 'react';
import { View, ScrollView, TouchableOpacity, Text } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import useSearchUsers from 'services/user/use-search-users';
import SearchedUser from 'navigation/screens/users-search/user';
import useSavedSearchResults from 'services/user/use-saved-search';
import useSearchPosts from 'services/posts/get-search-posts';

import ListEmpty from 'components/list-empty';
import SearchBar from 'components/ui/search-bar';
import ScreenHeader from 'components/screen-header';
import LoadingIndicator from 'components/loading-indicator';
import ProfilePosts from 'components/profile-posts';
import TextSecondary from 'components/typography/text-secondary';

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
  const { data: savedUsersData, isLoading: savedUsersLoading } =
    useSavedSearchResults();
  const { data: searchedUsersData, isLoading: usersLoading } =
    useSearchUsers(searchValue);

  const [searchTextPosts, setSearchTextPosts] = useState(hashtag || '');
  const searchPostsValue = useDeferredValue(searchTextPosts);

  const {
    data,
    isLoading: isLoadingPosts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetchSearchPosts
  } = useSearchPosts(searchPostsValue);

  const users = useMemo(() => {
    if (!!searchValue) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat();
    } else {
      return savedUsersData?.data.users.slice(0, SAVED_SEARCH_USERS_LIMIT);
    }
  }, [
    searchedUsersData,
    savedUsersData,
    searchValue,
    SAVED_SEARCH_USERS_LIMIT
  ]);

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

  const isLoading = usersLoading || savedUsersLoading || isLoadingPosts;

  const postsData = useMemo(() => {
    if (data) {
      return data.pages.flatMap(page => page.posts?.data || []);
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
      console.log('123');
    },
    [posts]
  );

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
            />
          ) : (
            <SearchBar
              value={searchTextPosts}
              handleValueChange={handleSearchPostsChange}
            />
          )}
        </View>
        {activeTab === 'users' && (
          <View className='flex-1 min-w-[2px] min-h-[2px] mx-5'>
            {isLoading && <LoadingIndicator />}
            {users && (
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
                ListEmptyComponent={() =>
                  !!searchValue ? (
                    <ListEmpty text='No users found' />
                  ) : undefined
                }
              />
            )}
          </View>
        )}
        {activeTab === 'posts' && (
          <>
            {posts.length > 0 ? (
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
                ListFooterComponent={<View />}
                onEndReached={loadMorePosts}
                onEndReachedThreshold={0.5}
              />
            ) : (
              <TextSecondary className='text-center mt-2'>
                No results found
              </TextSecondary>
            )}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

export default UsersSearchScreen;
