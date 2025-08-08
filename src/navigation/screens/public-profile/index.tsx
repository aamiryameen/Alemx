import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  StatusBar,
  BackHandler,
  Text,
  TouchableOpacity
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import { useMutation } from '@tanstack/react-query';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { CommonActions, useFocusEffect } from '@react-navigation/native';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';

import useUser from 'store/user';
import PublicProfileChatButton from './chat';
import ShareLinks from 'components/shareLinks';
import Title from 'components/typography/title';
import IconButton from 'components/icon-button';
import PublicProfileFollowButton from './follow';
import NoticeModal from 'components/NoticeModal';
import { showSuccessToast } from 'lib/utils/toast';
import { IS_ANDROID } from 'lib/constants/platform';
import ProfilePosts from 'components/profile-posts';
import LoadingModal from 'components/modals/loading';
import { blockUser, unBlockUser } from 'services/user/block-user';
import useUserPosts from 'services/posts/get-user-posts';
import StyledFastImage from 'components/styled/fast-image';
import MenuSheetButton from 'components/menu-sheet-button';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import useProfileById from 'services/user/use-profile-by-id';
import TextPrimary from 'components/typography/text-primary';
import useReferralLink from 'services/user/use-referral-link';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { addStarUser } from 'services/user/assign-starred-user';
import { deleteStarUser } from 'services/user/delete-star-user';
import TextSecondary from 'components/typography/text-secondary';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import useRefetchPhotosPosts from 'services/posts/get-photos-posts';
import useRefetchVideosPosts from 'services/posts/get-videos-posts';
import { PROFILE_TAB_BUTTONS } from 'lib/constants/profile-tab-buttons';
import type { PublicProfileStackScreenProps } from 'types/navigation';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';
import PointsIcon from 'assets/svgs/points.svg';
import BlockIcon from 'assets/svgs/block.svg';
import MoneyIcon from 'assets/svgs/money.svg';
import ShareIcon from 'assets/svgs/share-story.svg';
import SendMoneyIcon from 'assets/svgs/send-money.svg';
import ReceiveMoneyIcon from 'assets/svgs/receive-money.svg';
import StarIcon from 'assets/svgs/empty-star.svg';
import StarFullIcon from 'assets/svgs/star.svg';
import { getSettingsMessageByUserId } from 'services/user';

function PublicProfileScreen({
  route,
  navigation
}: PublicProfileStackScreenProps<'Profile'>) {
  const id = route.params?.id;
  const save = route.params?.save;

  const { top } = useSafeAreaInsets();
  const sheetRef = useRef<BottomSheetModal>(null);
  const [selectedTabId, setSelectedTabId] = useState(
    PROFILE_TAB_BUTTONS[0]?.id!
  );

  const user = useUser(state => state.user);
  const isOwner = user?.user_id == id;
  console.log(id, save);

  const {
    data: publicUser,
    isLoading,
    refetch,
    error
  } = useProfileById({ id, save });
  console.log(publicUser);
  useEffect(() => {
    if (error) {
      navigation.replace('NotFound');
    }
  }, [error, navigation]);

  const [isVisibleNotice, setIsVisibleNotice] = useState<boolean>(false);
  const { data: referralData } = useReferralLink({
    user_id: publicUser?.user_id
  });
  const referralLink = referralData?.data?.url;

  const profileBtns: MenuSheetButtonProps[] = [
    {
      icon: <BlockIcon />,
      text: publicUser?.is_blocked ? 'Unblock User' : 'Block User',
      onPress: () => handleVisibleNotice()
    },
    // {
    //   icon: <MoneyIcon color='#717171' />,
    //   text: 'Attention Price'
    // },
    {
      icon: <ShareIcon color='rgba(113, 113, 113, 1)' width={24} height={24} />,
      text: 'Share Profile',
      onPress: () => {
        handleSheetDismiss();
        handleOpenSheet();
      }
    },
    // {
    //   icon: <SendMoneyIcon />,
    //   text: 'Send Money'
    // },
    // {
    //   icon: <ReceiveMoneyIcon />,
    //   text: 'Receive Money'
    // },
    {
      icon: (
        <View className='pl-[3px]'>
          <StarIcon color='rgba(113, 113, 113, 1)' width={20} height={20} />
        </View>
      ),
      text: publicUser?.is_star ? 'Remove a star' : 'Given a star',
      onPress: () =>
        publicUser?.is_star ? handleDeleteStarUser() : handleAssignStarUser()
    }
  ];

  const {
    data: userPostData,
    isLoading: isLoadingUserPost,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetchUserPosts
  } = useUserPosts(publicUser?.user_id);
  const {
    data: photosPostData,
    isLoading: isLoadingPhotosPost,
    fetchNextPage: fetchNextPagePhotos,
    hasNextPage: hasNextPagePhotos,
    isFetchingNextPage: isFetchingNextPagePhotos,
    refetchPhotosPosts
  } = useRefetchPhotosPosts(
    selectedTabId,
    PROFILE_TAB_BUTTONS,
    publicUser?.user_id,
    true
  );
  const {
    data: videosPostData,
    isLoading: isLoadingVideosPost,
    fetchNextPage: fetchNextPageVideos,
    hasNextPage: hasNextPageVideos,
    isFetchingNextPage: isFetchingNextPageVideos,
    refetchVideosPosts
  } = useRefetchVideosPosts(
    selectedTabId,
    PROFILE_TAB_BUTTONS,
    publicUser?.user_id,
    true
  );

  const [settingsMessage, setSettingsMessage] = useState<{
    message_price: number | null;
    reply_price: number | null;
  }>({
    message_price: null,
    reply_price: null
  });
  const [isLoadingUserSettings, setIsLoadingUserSettings] = useState(false);
  const fetchSettingsMessage = async () => {
    try {
      setIsLoadingUserSettings(true);
      const { data } = await getSettingsMessageByUserId(id);
      setSettingsMessage(prev => ({
        ...prev,
        message_price: Math.floor(data.message_price) || null,
        reply_price: Math.floor(data.reply_price) || null
      }));
    } catch (error) {
      setSettingsMessage(prev => ({
        ...prev,
        message_price: null,
        reply_price: null
      }));
      console.log('Error', error);
    } finally {
      setIsLoadingUserSettings(false);
    }
  };
  useEffect(() => {
    fetchSettingsMessage();
  }, [id]);

  // const posts = userPostData?.pages.flatMap(page => page.data.posts) || [];
  // const photosPosts = photosPostData?.pages.flatMap(page => page) || [];
  // const photosVideos = videosPostData?.pages.flatMap(page => page) || [];
  const [posts, setPosts] = useState<any[]>([]);
  const [photosPosts, setPhotosPosts] = useState<any[]>([]);
  const [photosVideos, setPhotosVideos] = useState<any[]>([]);
  const menuSheetRef = useRef<BottomSheetModal>(null);

  const loadMoreUsers = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const loadMorePhotos = useCallback(() => {
    if (hasNextPagePhotos && !isFetchingNextPagePhotos) {
      fetchNextPagePhotos();
    }
  }, [hasNextPagePhotos, isFetchingNextPagePhotos, fetchNextPagePhotos]);

  const loadMoreVideos = useCallback(() => {
    if (hasNextPageVideos && !isFetchingNextPageVideos) {
      fetchNextPageVideos();
    }
  }, [hasNextPageVideos, isFetchingNextPageVideos, fetchNextPageVideos]);

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
  }, []);

  const handleMenuPress = useCallback(() => {
    menuSheetRef.current?.present();
  }, []);

  const handleSheetDismiss = useCallback(() => {
    if (menuSheetRef?.current) {
      menuSheetRef.current.dismiss();
    }
  }, [menuSheetRef]);

  function handleAvatarPress() {
    navigation.navigate('ImageGallery', {
      images: [publicUser?.profile_photo!]
    });
  }

  function handleBack() {
    const canGoBack = navigation.canGoBack();

    if (canGoBack) {
      navigation.goBack();
    } else {
      handleBackToHome();
    }
  }

  function handleNavigatePress(route: 'Followings' | 'Followers') {
    navigation.navigate(route, {
      user_id: id
    });
  }

  const mutationAdd = useMutation({
    mutationFn: async (userId: string) => {
      await addStarUser(userId);
    },
    onSuccess: () => {
      refetch();
      showSuccessToast('You have successfully given a star to a user');
      handleSheetDismiss();
    },
    onError: (e: any) => {
      console.log('Error delete stared user: ' + e);
    }
  });

  async function handleAssignStarUser() {
    if (publicUser?.user_id) {
      mutationAdd.mutate(publicUser.user_id);
    }
  }

  const mutationDelete = useMutation({
    mutationFn: async (userId: string) => {
      await deleteStarUser(userId);
    },
    onSuccess: () => {
      refetch();
      showSuccessToast('Star user successfully removed');
      handleSheetDismiss();
    },
    onError: (e: any) => {
      console.log('Error delete stared user: ' + e);
    }
  });

  async function handleDeleteStarUser() {
    if (publicUser?.user_id) {
      mutationDelete.mutate(publicUser.user_id);
    }
  }

  function handleBackToHome() {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [
          {
            name: 'BottomTabs',
            state: {
              index: 0,
              routes: [
                {
                  name: 'HomeStack',
                  state: {
                    index: 0,
                    routes: [{ name: 'Home' }]
                  }
                }
              ]
            }
          }
        ]
      })
    );
  }

  function handleVisibleNotice() {
    setIsVisibleNotice(true);
    handleSheetDismiss();
  }

  function formatNumber(num: number): string {
    if (num >= 1000) {
      const formatted = (num / 1000).toFixed(1);
      return `${
        formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted
      }K`;
    }
    return num.toString();
  }

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  async function handleBlockUser() {
    try {
      if (publicUser?.is_blocked) {
        await unBlockUser(publicUser?.id as string);
        showSuccessToast('User successfully unblocked');
      } else {
        await blockUser(publicUser?.id as string);
        showSuccessToast('User successfully blocked');
      }
      await refetch();
      setIsVisibleNotice(false);
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  }

  async function allRefetch() {
    await refetchUserPosts();
    await refetchPhotosPosts();
    await refetchVideosPosts();
  }

  function renderHeaderItem() {
    return (
      !isLoading &&
      publicUser && (
        <View>
          <StyledFastImage
            className='w-full h-[198px] rounded-b-[32px]'
            source={
              publicUser?.wallpaper
                ? { uri: publicUser?.wallpaper }
                : require('assets/images/default-wallpaper.webp')
            }
          />
          <IconButton
            onPress={handleBack}
            style={{ top: top + (IS_ANDROID ? 10 : 0) }}
            className='w-10 h-10 absolute left-4 '>
            <BackIcon />
          </IconButton>
          <View className='mt-[-40px]'>
            <ProfileScreenAvatar
              onPress={handleAvatarPress}
              category={publicUser?.category}
              imageUrl={publicUser?.profile_photo}
            />
            <View className='flex-row items-center justify-center'>
              <Title className='text-2xl text-center mt-4'>
                {publicUser?.username}
              </Title>
              {publicUser?.is_star && (
                <StarFullIcon
                  color='#FFC700'
                  width={20}
                  height={20}
                  className='mt-[18px]'
                />
              )}
            </View>
            <TextPrimary className='text-center text-blue-500 mb-1'>
              @{publicUser?.nickname}
            </TextPrimary>
            {publicUser?.description && (
              <Text className='font-inter text-xs font-medium text-center text-gray-5 mt-1'>
                {publicUser?.description}
              </Text>
            )}
            {/* <View className='mx-4 bg-dark-blue-3 py-4 px-[10px] rounded-lg flex-row items-center justify-between mt-6'>
              <View className='w-1/3 items-center'>
                <Text className='font-inter text-2xl font-medium text-lm-primary'>
                  *****
                </Text>
                <Text className='font-inter text-xs font-normal text-gray-1 mt-[-5px]'>
                  Balance
                </Text>
              </View>
              <View className='w-1/3 items-center'>
                <Text className='font-inter text-2xl font-medium text-lm-primary'>
                  *****
                </Text>
                <Text className='font-inter text-xs font-normal text-gray-1 mt-[-5px]'>
                  Last month profit
                </Text>
              </View>
              <View className='w-1/3 items-center'>
                <Text className='font-inter text-2xl font-medium text-lm-primary'>
                  *****
                </Text>
                <Text className='font-inter text-xs font-normal text-gray-1 mt-[-5px]'>
                  Total earned
                </Text>
              </View>
            </View> */}
            {!publicUser?.blocked_by && (
              <View className='mx-8 rounded-lg flex-row items-center justify-between mt-6'>
                <TouchableOpacity className='items-center'>
                  <Text className='font-inter text-base font-medium text-lm-primary'>
                    {publicUser?.total_posts}
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-1'>
                    Posts
                  </Text>
                </TouchableOpacity>
                <View className='h-9 w-[1px] bg-blue-2' />
                <TouchableOpacity
                  className='items-center'
                  onPress={() => handleNavigatePress('Followers')}>
                  <Text className='font-inter text-base font-medium text-lm-primary'>
                    {formatNumber(publicUser?.followers)}
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-1'>
                    Followers
                  </Text>
                </TouchableOpacity>
                <View className='h-9 w-[1px] bg-blue-2' />
                <TouchableOpacity
                  className='items-center'
                  onPress={() => handleNavigatePress('Followings')}>
                  <Text className='font-inter text-base font-medium text-lm-primary'>
                    {formatNumber(publicUser?.followings)}
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-1'>
                    Following
                  </Text>
                </TouchableOpacity>
                <View className='h-9 w-[1px] bg-blue-2' />
                <TouchableOpacity className='items-center'>
                  <Text className='font-inter text-base font-medium text-lm-primary'>
                    {publicUser?.total_likes}
                  </Text>
                  <Text className='font-inter text-xs font-normal text-gray-1'>
                    Likes
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {!isOwner && !publicUser?.blocked_by && (
              <View className='flex-row items-center mx-4 mt-6'>
                <PublicProfileFollowButton
                  userId={id}
                  username={publicUser?.username}
                  isFollowing={publicUser?.is_following}
                />
                <PublicProfileChatButton
                  userId={id}
                  settingsMessage={settingsMessage}
                />
                <IconButton
                  className='relative border border-red-3 h-12 w-12 rounded-lg ml-4'
                  onPress={handleMenuPress}>
                  <PointsIcon color='white' width={24} height={24} />
                </IconButton>
              </View>
            )}
            {!publicUser?.private_profile && !publicUser?.blocked_by && (
              <View className='flex-row items-center justify-between my-3 px-5'>
                {PROFILE_TAB_BUTTONS.map(tab => (
                  <TouchableOpacity
                    key={tab.id}
                    className={`flex-1 justify-center items-center border-b h-8 ${
                      tab.id === selectedTabId
                        ? 'border-red-1'
                        : 'border-transparent'
                    }`}
                    onPress={() => setSelectedTabId(tab.id)}>
                    <Text
                      className={`text-xs font-normal ${
                        tab.id === selectedTabId ? 'opacity-100' : 'opacity-30'
                      } text-white`}>
                      {tab.text}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>
      )
    );
  }

  const tabData = [
    {
      id: PROFILE_TAB_BUTTONS[0]?.id,
      data: posts,
      loadMore: loadMoreUsers,
      refetchPosts: refetchUserPosts,
      isLoadingPosts: isLoadingUserPost
    },
    {
      id: PROFILE_TAB_BUTTONS[1]?.id,
      data: photosPosts,
      loadMore: loadMorePhotos,
      refetchPosts: refetchPhotosPosts,
      isLoadingPosts: isLoadingPhotosPost
    },
    {
      id: PROFILE_TAB_BUTTONS[2]?.id,
      data: photosVideos,
      loadMore: loadMoreVideos,
      refetchPosts: refetchVideosPosts,
      isLoadingPosts: isLoadingVideosPost
    }
  ];

  const { data, loadMore, refetchPosts, isLoadingPosts } = tabData.find(
    tab => tab.id === selectedTabId
  ) || {
    data: [],
    loadMore: () => {},
    refetchPosts: () => {},
    isLoadingPosts: false
  };

  const handleLike = useCallback(
    (postId: number) => {
      if (selectedTabId === 0) {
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
      }
      if (selectedTabId === 2) {
        const updatedPosts = photosPosts.map(post =>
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
        setPhotosPosts(updatedPosts);
      }
      if (selectedTabId === 3) {
        const updatedPosts = photosVideos.map(post =>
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
        setPhotosVideos(updatedPosts);
      }
    },
    [posts, photosPosts, photosVideos, selectedTabId]
  );

  const handleComents = useCallback(
    (postId: number) => {
      if (selectedTabId === 0) {
        const updatedPosts = posts.map(post =>
          post.id === postId
            ? {
                ...post,
                total_comments: post.total_comments + 1
              }
            : post
        );
        setPosts(updatedPosts);
      }
      if (selectedTabId === 2) {
        const updatedPosts = photosPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                total_comments: post.total_comments + 1
              }
            : post
        );
        setPhotosPosts(updatedPosts);
      }
      if (selectedTabId === 3) {
        const updatedPosts = photosVideos.map(post =>
          post.id === postId
            ? {
                ...post,
                total_comments: post.total_comments + 1
              }
            : post
        );
        setPhotosVideos(updatedPosts);
      }
    },
    [posts, photosPosts, photosVideos, selectedTabId]
  );

  const handleRepost = useCallback(
    (postId: number) => {
      if (selectedTabId === 0) {
        const updatedPosts = posts.map(post =>
          post.id === postId
            ? {
                ...post,
                total_reposts: post.total_reposts + 1
              }
            : post
        );
        setPosts(updatedPosts);
      }
      if (selectedTabId === 2) {
        const updatedPosts = photosPosts.map(post =>
          post.id === postId
            ? {
                ...post,
                total_reposts: post.total_reposts + 1
              }
            : post
        );
        setPhotosPosts(updatedPosts);
      }
      if (selectedTabId === 3) {
        const updatedPosts = photosVideos.map(post =>
          post.id === postId
            ? {
                ...post,
                total_reposts: post.total_reposts + 1
              }
            : post
        );
        setPhotosVideos(updatedPosts);
      }
    },
    [posts, photosPosts, photosVideos, selectedTabId]
  );

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        const canGoBack = navigation.canGoBack();

        if (canGoBack) {
          return false;
        } else {
          handleBackToHome();
          return true;
        }
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress
      );

      return () => subscription.remove();
    }, [navigation])
  );

  useEffect(() => {
    setPosts(userPostData?.pages.flatMap(page => page.data.posts) || []);
  }, [userPostData]);

  useEffect(() => {
    setPhotosPosts(photosPostData?.pages.flatMap(page => page) || []);
  }, [photosPostData]);

  useEffect(() => {
    setPhotosVideos(videosPostData?.pages.flatMap(page => page) || []);
  }, [videosPostData]);

  return isLoading || isLoadingUserSettings ? (
    <LoadingModal />
  ) : (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor='transparent' />
      {publicUser?.blocked_by ? (
        renderHeaderItem()
      ) : (
        <FlashList
          data={data}
          estimatedItemSize={200}
          keyExtractor={(_, index) => index.toString()}
          renderItem={({ item }) => (
            <View className='px-4 mt-2'>
              <ProfilePosts
                item={item}
                refetch={allRefetch}
                isPublic
                toggleFeedLike={handleLike}
                toggleFeedComents={handleComents}
                toggleFeedRepost={handleRepost}
              />
            </View>
          )}
          ListHeaderComponent={
            <View>
              {renderHeaderItem()}
              {data.length === 0 && (
                <TextSecondary className='text-center flex-1 mt-2'>
                  No results found
                </TextSecondary>
              )}
            </View>
          }
          ListFooterComponent={<View />}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          onRefresh={() => {
            refetch();
            refetchPosts();
          }}
          refreshing={isLoading || isLoadingPosts}
        />
      )}

      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title={
          publicUser?.is_blocked
            ? 'Are you sure you want to unblock this user?'
            : 'Are you sure you want to block this user?'
        }
        btnText={publicUser?.is_blocked ? 'Yes, unblock' : 'Yes, block'}
        handleBtnClick={handleBlockUser}
        type='bad'
      />
      <MenuSheet ref={menuSheetRef} height={profileBtns.length * 50}>
        {profileBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <ActionSheet ref={sheetRef} height={176} isLine>
        <View className='flex-1 max-h-[155px] pt-4'>
          <ShareLinks
            referralLink={referralLink}
            title='Share profile'
            handleCloseSheet={handleCloseSheet}
          />
        </View>
      </ActionSheet>
    </SafeAreaView>
  );
}

export default PublicProfileScreen;
