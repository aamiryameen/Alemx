import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import ScreenHeader from 'components/screen-header';
import SearchReels from 'components/search-reels';
import UserAvatar from 'components/avatar/user';
import {
  fetchStoryLikes,
  fetchStoryViewsByCountry,
  fetchStoryViewsByCity,
  fetchStoryShares
} from 'services/stories/analytics';

// icon
import ViewIcon from 'assets/svgs/story-stats/view.svg';
import LikeIcon from 'assets/svgs/story-stats/like.svg';
import ShareIcon from 'assets/svgs/story-stats/reports.svg';
import MessageIcon from 'assets/svgs/story-stats/message.svg';
import UserIcon from 'assets/svgs/story-stats/user-plus.svg';
import LikeUserIcon from 'assets/svgs/story-stats/like-user.svg';
import { getUserIdFromJid } from 'lib/utils/chat';
import SDK from 'lib/mirrorfly-sdk';
import useFollow from 'services/user/use-follow';

function StoryStatsScreen({ navigation, route }: any) {
  const storyId: string | undefined = route?.params?.storyId;
  const { mutateAsync: follow } = useFollow();
  const [activeTab, setActiveTab] = useState<'views' | 'likes' | 'reports'>(
    'views'
  );
  const [searchValue, setSearchValue] = useState('');
  const [likes, setLikes] = useState<
    {
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
      is_follower: boolean;
      is_following: boolean;
    }[]
  >([]);
  const [viewsByCountry, setViewsByCountry] = useState<
    {
      country: string;
      views: number;
    }[]
  >([]);
  const [viewsByCity, setViewsByCity] = useState<
    {
      city: string;
      state: string;
      country: string;
      views: number;
    }[]
  >([]);
  const [shares, setShares] = useState<
    {
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
      share_type: 'EXTERNAL' | 'STORY_RESHARE';
      shared_at: string;
    }[]
  >([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const tabs = [
    {
      title: 'Views',
      query: 'views',
      icon: <ViewIcon />,
      onPress: () => {
        setActiveTab('views');
        // Оновлюємо дані при переключенні на таб Views
        if (storyId) {
          loadViewsByCountry();
          loadViewsByCity();
        }
      }
    },
    {
      title: 'Likes',
      query: 'likes',
      icon: <LikeIcon />,
      onPress: () => {
        setActiveTab('likes');
        // Оновлюємо дані при переключенні на таб Likes
        if (storyId) {
          loadLikes(1, searchValue);
        }
      }
    },
    {
      title: 'Reposts',
      query: 'reports',
      icon: <ShareIcon />,
      onPress: () => {
        setActiveTab('reports');
        // Оновлюємо дані при переключенні на таб Reports
        if (storyId) {
          loadShares(1);
        }
      }
    }
  ];

  const loadLikes = useCallback(
    async (pageNum = 1, search = '') => {
      if (!storyId) return;

      setLoading(true);
      try {
        const res = await fetchStoryLikes(Number(storyId), pageNum, 20, search);
        if (res?.success) {
          if (pageNum === 1) {
            setLikes(res.data || []);
          } else {
            setLikes(prev => [...prev, ...(res.data || [])]);
          }

          setHasMore((res.data || []).length === 20);
        }
      } catch (error) {
        console.error('Error loading likes:', error);
      } finally {
        setLoading(false);
      }
    },
    [storyId]
  );

  const loadViewsByCountry = useCallback(async () => {
    if (!storyId) return;

    setLoading(true);
    try {
      const res = await fetchStoryViewsByCountry(String(storyId));
      if (res?.success) {
        setViewsByCountry(res.data || []);
      }
    } catch (error: any) {
      console.error('Error loading views by country:', error.response.data);
      setViewsByCountry([]);
    } finally {
      setLoading(false);
    }
  }, [storyId]);

  const loadViewsByCity = useCallback(async () => {
    if (!storyId) return;

    setLoading(true);
    try {
      const res = await fetchStoryViewsByCity(
        'a08d7381f3d84c319ff4b3f812abf9c4'
      );
      if (res?.success) {
        setViewsByCity(res.data || []);
      }
    } catch (error: any) {
      console.error('Error loading views by city:', error.response.data);
      setViewsByCity([]);
    } finally {
      setLoading(false);
    }
  }, [storyId]);

  const loadShares = useCallback(
    async (pageNum = 1) => {
      if (!storyId) return;

      setLoading(true);
      try {
        const res = await fetchStoryShares(storyId, pageNum, 20);
        if (res?.success) {
          if (pageNum === 1) {
            setShares(res.data || []);
          } else {
            setShares(prev => [...prev, ...(res.data || [])]);
          }
          setHasMore((res.data || []).length === 20);
        }
      } catch (error) {
        console.error('Error loading shares:', error);
        setShares([]);
      } finally {
        setLoading(false);
      }
    },
    [storyId]
  );

  const handleSearch = useCallback(
    (value: string) => {
      setSearchValue(value);
      setPage(1);
      setLikes([]);
      loadLikes(1, value);
    },
    [loadLikes]
  );

  useEffect(() => {
    if (activeTab === 'likes' && storyId) {
      loadLikes(1, searchValue);
    } else if (activeTab === 'views' && storyId) {
      loadViewsByCountry();
      loadViewsByCity();
    } else if (activeTab === 'reports' && storyId) {
      loadShares(1);
    }
  }, [
    activeTab,
    storyId,
    loadLikes,
    loadViewsByCountry,
    loadViewsByCity,
    loadShares,
    searchValue
  ]);

  const handleLoadMore = useCallback(() => {
    if (hasMore && !loading) {
      const nextPage = page + 1;
      setPage(nextPage);

      if (activeTab === 'likes') {
        loadLikes(nextPage, searchValue);
      } else if (activeTab === 'reports') {
        loadShares(nextPage);
      }
    }
  }, [hasMore, loading, page, searchValue, loadLikes, loadShares, activeTab]);

  useEffect(() => {
    if (activeTab === 'likes' && storyId) {
      loadLikes(1, searchValue);
    }
  }, [activeTab, storyId, loadLikes]);

  // Оновлюємо дані при поверненні на екран
  useFocusEffect(
    useCallback(() => {
      if (storyId) {
        if (activeTab === 'likes') {
          loadLikes(1, searchValue);
        } else if (activeTab === 'views') {
          loadViewsByCountry();
          loadViewsByCity();
        } else if (activeTab === 'reports') {
          loadShares(1);
        }
      }
    }, [
      storyId,
      activeTab,
      loadLikes,
      loadViewsByCountry,
      loadViewsByCity,
      loadShares,
      searchValue
    ])
  );

  const handleNavigateToUser = useCallback((userId: string) => {
    navigation.navigate('PublicProfile', {
      screen: 'Profile',
      params: {
        id: userId,
        save: true
      }
    });
  }, []);

  const fetchFollowers = useCallback(
    async (userId: string) => {
      try {
        const res = await follow(userId);
        if (res?.success) {
          setLikes(prev =>
            prev.map(item =>
              item.user_id === userId ? { ...item, is_following: true } : item
            )
          );
          await loadLikes(1, searchValue);
        }
      } catch (error) {
        console.log('error', error);
      }
    },
    [follow, loadLikes, searchValue]
  );

  const renderLikeItem = useCallback(
    ({ item }: { item: any }) => (
      <View className='flex-row items-center justify-between my-[10px]'>
        <TouchableOpacity
          className='flex-row items-center'
          onPress={() => {
            handleNavigateToUser(item.user_id);
          }}>
          <View className='relative'>
            <UserAvatar
              category={'GRAY'}
              className='w-10 h-10'
              source={{ uri: item.profile_photo }}
            />
            <LikeUserIcon className='absolute bottom-[-4px] right-[-4px]' />
          </View>
          <View className='ml-4'>
            <Text className='font-inter font-normal text-[15px] text-lm-primary'>
              {item.username}
            </Text>
          </View>
        </TouchableOpacity>
        <View>
          {(item.is_follower && item.is_following) || item.is_following ? (
            <TouchableOpacity
              onPress={() => {
                const userJidData = SDK.getJid(item.user_id);

                const userJid = userJidData?.userJid || '';

                navigation.navigate('BottomTabs', {
                  screen: 'ChatsStack',
                  params: {
                    screen: 'Messages',
                    params: {
                      chatUser: userJid,
                      userId: getUserIdFromJid(item.user_id) || ''
                    }
                  }
                });
              }}>
              <MessageIcon />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                fetchFollowers(item.user_id);
              }}>
              <UserIcon />
            </TouchableOpacity>
          )}
        </View>
      </View>
    ),
    []
  );

  const renderShareItem = useCallback(
    ({ item }: { item: any }) => (
      <View className='flex-row items-center justify-between my-[10px]'>
        <TouchableOpacity
          className='flex-row items-center'
          onPress={() => {
            handleNavigateToUser(item.user_id);
          }}>
          <View className='relative'>
            <UserAvatar
              category={'GRAY'}
              className='w-10 h-10'
              source={{ uri: item.profile_photo }}
            />
            <ShareIcon className='absolute bottom-[-4px] right-[-4px]' />
          </View>
          <View className='ml-4 flex-1'>
            <Text className='font-inter font-normal text-[15px] text-lm-primary'>
              {item.username}
            </Text>
            <Text className='font-inter text-xs text-gray-20 mt-1'>
              {item.share_type === 'EXTERNAL'
                ? 'Shared externally'
                : 'Reshared story'}
            </Text>
            <Text className='font-inter text-xs text-gray-20'>
              {new Date(item.shared_at).toLocaleDateString()}
            </Text>
          </View>
        </TouchableOpacity>
        <View>
          {(item.is_follower && item.is_following) || item.is_following ? (
            <TouchableOpacity
              onPress={() => {
                const userJidData = SDK.getJid(item.user_id);
                const userJid = userJidData?.userJid || '';

                navigation.navigate('BottomTabs', {
                  screen: 'ChatsStack',
                  params: {
                    screen: 'Messages',
                    params: {
                      chatUser: userJid,
                      userId: getUserIdFromJid(item.user_id) || ''
                    }
                  }
                });
              }}>
              <MessageIcon />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                fetchFollowers(item.user_id);
              }}>
              <UserIcon />
            </TouchableOpacity>
          )}
        </View>
      </View>
    ),
    []
  );

  return (
    <SafeAreaView className='flex-1' edges={['left', 'right', 'bottom']}>
      <ScreenHeader
        title='Story stats'
        customHandle={() => navigation.goBack()}
        rightElement={null}
        st='flex-row justify-between'
        textStyles='text-center'
      />

      <View className='px-4 flex-1'>
        <View className='flex-row items-center gap-2 mb-4'>
          {tabs.map((tab, index) => (
            <TouchableOpacity
              key={index}
              className={`flex-row items-center py-3 px-[7px] rounded-xl ${
                activeTab === tab.query && 'bg-blue-2'
              }`}
              onPress={tab.onPress}>
              <View className='flex-row items-center gap-2'>
                {React.cloneElement(tab.icon, {
                  stroke: activeTab === tab.query ? 'white' : '#8E8E93'
                })}
                <Text
                  className={`font-inter text-[15px] ${
                    activeTab === tab.query ? 'text-lm-primary' : 'text-gray-20'
                  }`}>
                  {tab.title}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {activeTab === 'likes' && (
          <>
            <View className='mb-4'>
              <SearchReels
                value={searchValue}
                handleChange={handleSearch}
                placeholder='Search by username or nickname'
              />
            </View>
            <FlatList
              data={likes}
              renderItem={renderLikeItem}
              keyExtractor={item => item.user_id}
              showsVerticalScrollIndicator={false}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                loading ? (
                  <View className='py-4'>
                    <Text className='text-center text-gray-20'>Loading...</Text>
                  </View>
                ) : null
              }
              ListEmptyComponent={
                !loading ? (
                  <View className='py-8'>
                    <Text className='text-center text-gray-20'>
                      No likes found
                    </Text>
                  </View>
                ) : null
              }
            />
          </>
        )}

        {activeTab === 'views' && (
          <>
            <View className='mb-4'>
              <Text className='font-inter text-lg font-semibold text-lm-primary mb-2'>
                Viewers by country
              </Text>
              {loading ? (
                <View className='py-4'>
                  <Text className='text-center text-gray-20'>Loading...</Text>
                </View>
              ) : viewsByCountry.length > 0 ? (
                <View className='space-y-2'>
                  {viewsByCountry.map((item, index) => (
                    <View
                      key={index}
                      className='flex-row items-center justify-between bg-gray-8 rounded-lg p-3'>
                      <Text className='font-inter text-sm font-medium text-lm-primary'>
                        {item.country}
                      </Text>
                      <Text className='font-inter text-sm font-medium text-gray-20'>
                        {item.views} views
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text className='text-center text-gray-20 py-4'>
                  No country data available
                </Text>
              )}
            </View>

            <View className='mb-4'>
              <Text className='font-inter text-lg font-semibold text-lm-primary mb-2'>
                Viewers by cities
              </Text>
              {loading ? (
                <View className='py-4'>
                  <Text className='text-center text-gray-20'>Loading...</Text>
                </View>
              ) : viewsByCity.length > 0 ? (
                <View className='space-y-2'>
                  {viewsByCity.map((item, index) => (
                    <View
                      key={index}
                      className='flex-row items-center justify-between bg-gray-8 rounded-lg p-3'>
                      <View className='flex-1'>
                        <Text className='font-inter text-sm font-medium text-lm-primary'>
                          {item.city}, {item.state}
                        </Text>
                        <Text className='font-inter text-xs text-gray-20'>
                          {item.country}
                        </Text>
                      </View>
                      <Text className='font-inter text-sm font-medium text-gray-20'>
                        {item.views} views
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text className='text-center text-gray-20 py-4'>
                  No city data available
                </Text>
              )}
            </View>
          </>
        )}

        {activeTab === 'reports' && (
          <>
            <View className='mb-4'>
              <Text className='font-inter text-lg font-semibold text-lm-primary mb-2'>
                Users who shared this story
              </Text>
            </View>
            <FlatList
              data={shares}
              renderItem={renderShareItem}
              keyExtractor={item => item.user_id}
              showsVerticalScrollIndicator={false}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                loading ? (
                  <View className='py-4'>
                    <Text className='text-center text-gray-20'>Loading...</Text>
                  </View>
                ) : null
              }
              ListEmptyComponent={
                !loading ? (
                  <View className='py-8'>
                    <Text className='text-center text-gray-20'>
                      No shares found
                    </Text>
                  </View>
                ) : null
              }
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

export default StoryStatsScreen;
