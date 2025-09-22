import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import { View, StatusBar, TouchableOpacity, Text } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { CommonActions } from '@react-navigation/native';

import messaging from '@react-native-firebase/messaging';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { FlashList } from '@shopify/flash-list';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';

import ProfileScreenAvatar from 'components/profile-screen-avatar';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import SuccessModal from 'components/modals/success-modal';
import StyledFastImage from 'components/styled/fast-image';
import ProfilePosts from 'components/profile-posts';
import TextSecondary from 'components/typography/text-secondary';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton from 'components/menu-sheet-button';
import NoticeModal from 'components/NoticeModal';
import TextPrimary from 'components/typography/text-primary';
import LoadingModal from 'components/modals/loading';

import type { MyProfileStackScreenProps } from 'types/navigation';

import { clearGoogleCredentials } from 'lib/utils/google-auth';
import { clearUserCredentials } from 'lib/utils/user';
import { wait } from 'lib/utils/wait';
import { showErrorToast } from 'lib/utils/toast';

import useUser from 'store/user';
import useToggle from 'hooks/useToggle';
import useUserPosts from 'services/posts/get-user-posts';
import useRefetchPhotosPosts from 'services/posts/get-photos-posts';
import { logoutClearVariables, mirrorflyLogout } from 'services/mirrorfly';
import useRefetchVideosPosts from 'services/posts/get-videos-posts';
import { deleteAccount, getProfile, logout } from 'services/user';

import ProfileQr from '../profile-qr';
import ProfileReferral from '../profile-referral';

import EditIcon from 'assets/svgs/edit.svg';
import LinkIcon from 'assets/svgs/linkLight.svg';
import SendIcon from 'assets/svgs/send.svg';
import ProfileIcon from 'assets/svgs/profileLight.svg';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';
import AttentionSettingsIcon from 'assets/svgs/attention-settings.svg';
// import PurchasedIcon from 'assets/svgs/purchased.svg';
import SavedIcon from 'assets/svgs/saved.svg';
import EmailIcon from 'assets/svgs/email-sec.svg';
import PointsIcon from 'assets/svgs/points.svg';
import PinIcon from 'assets/svgs/pin.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import LogoutIcon from 'assets/svgs/logout.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import PrivacyIcon from 'assets/svgs/profile.svg';

function MyProfileScreen({
  navigation,
  route
}: MyProfileStackScreenProps<'Profile'>) {
  const PROFILE_TAB_BTNS = [
    {
      id: 0,
      text: 'All posts'
    },
    {
      id: 1,
      text: 'Stories',
      handleClick: () => navigation.navigate('MyStoriesScreen')
    },
    {
      id: 2,
      text: 'Pictures'
    },
    {
      id: 3,
      text: 'Videos'
    }
  ];
  const { top } = useSafeAreaInsets();
  const user = useUser(state => state.user);
  const [selectedTabId, setSelectedTabId] = useState(PROFILE_TAB_BTNS[0]?.id!);
  const sheetProfileRef = useRef<BottomSheetModal>(null);
  const sheetReferralRef = useRef<BottomSheetModal>(null);
  const {
    data: userPostData,
    isLoading: isLoadingUserPost,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetchUserPosts
  } = useUserPosts();
  const {
    data: photosPostData,
    isLoading: isLoadingPhotosPost,
    fetchNextPage: fetchNextPagePhotos,
    hasNextPage: hasNextPagePhotos,
    isFetchingNextPage: isFetchingNextPagePhotos,
    refetchPhotosPosts
  } = useRefetchPhotosPosts(selectedTabId, PROFILE_TAB_BTNS);
  const {
    data: videosPostData,
    isLoading: isLoadingVideosPost,
    fetchNextPage: fetchNextPageVideos,
    hasNextPage: hasNextPageVideos,
    isFetchingNextPage: isFetchingNextPageVideos,
    refetchVideosPosts
  } = useRefetchVideosPosts(selectedTabId, PROFILE_TAB_BTNS);
  const [posts, setPosts] = useState<any[]>([]);
  const [photosPosts, setPhotosPosts] = useState<any[]>([]);
  const [photosVideos, setPhotosVideos] = useState<any[]>([]);
  const sendMenuSheetRef = useRef<BottomSheetModal>(null);
  const controllersSheetRef = useRef<BottomSheetModal>(null);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const setUser = useUser(state => state.setUser);
  const [sheetType, setSheetType] = useState<'delete' | 'logout' | null>(null);
  const [isPending, toggleIsPending] = useToggle(false);

  const handleSendMenuPress = useCallback(() => {
    sendMenuSheetRef.current?.present();
  }, []);

  const handleControllersPress = useCallback(() => {
    controllersSheetRef.current?.present();
  }, []);

  const handleSendMenuDismiss = useCallback(() => {
    if (sendMenuSheetRef?.current) {
      sendMenuSheetRef.current.dismiss();
    }
  }, [sendMenuSheetRef]);

  const handleControllersDismiss = useCallback(() => {
    if (controllersSheetRef?.current) {
      controllersSheetRef.current.dismiss();
    }
  }, [controllersSheetRef]);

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

  const [successModalVisible, toggleSuccessModalVisible] = useToggle(false);

  const referralBtns: MenuSheetButtonProps[] = [
    {
      icon: <LinkIcon />,
      text: 'Send referral link',
      onPress: () => {
        sheetReferralRef.current?.present();
        handleSendMenuDismiss();
      }
    },
    {
      icon: <ProfileIcon />,
      text: 'Send profile link',
      onPress: () => {
        sheetProfileRef.current?.present();
        handleSendMenuDismiss();
      }
    }
  ];

  const controllersBtns: MenuSheetButtonProps[] = [
    {
      icon: <EditIcon color='rgba(113, 113, 113, 1)' className='ml-1' />,
      text: 'Edit Profile',
      onPress: () => {
        handleNavigatePress('EditProfile');
        handleControllersDismiss();
      }
    },
    {
      icon: <EditIcon color='rgba(113, 113, 113, 1)' className='ml-1' />,
      text: 'Privacy',
      onPress: () => {
        navigation.navigate('myPrivacySettings');
        handleControllersDismiss();
      }
    },
    {
      icon: <AttentionSettingsIcon />,
      text: 'Paid attention',
      onPress: () => {
        navigation.navigate('AttentionPriceMessage');
        handleControllersDismiss();
      }
    },
    // {
    //   icon: <PurchasedIcon color='#717171' />,
    //   text: 'Purchased content',
    //   onPress: () => {
    //     navigation.navigate('PurchasedContent');
    //     handleControllersDismiss();
    //   }
    // },
    {
      icon: <SavedIcon />,
      text: 'Saved posts',
      onPress: () => {
        navigation.navigate('SavedPosts');
        handleControllersDismiss();
      }
    },
    {
      icon: <EmailIcon />,
      text: 'Contact support',
      onPress: () => {
        navigation.navigate('ContactForm');
        handleControllersDismiss();
      }
    },
    {
      icon: <FlagIcon />,
      text: 'FAQ',
      onPress: () => {
        navigation.navigate('FAQ');
        handleControllersDismiss();
      }
    },
    {
      icon: <LogoutIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Logout',
      onPress: () => handleOpenModalNotice('logout')
    },
    {
      icon: <TrashIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Delete account',
      onPress: () => handleOpenModalNotice('delete')
    }
  ];

  const handleOpenModalNotice = useCallback((type: 'delete' | 'logout') => {
    setSheetType(type);
    setIsVisibleNotice(true);
  }, []);

  function handleCloseNotice() {
    return new Promise(resolve => {
      setIsVisibleNotice(false);

      setTimeout(resolve, 300);
    });
  }

  async function handleConfirm() {
    toggleIsPending();

    const actionFunc = sheetType === 'delete' ? deleteAccount : logout;

    try {
      await handleCloseNotice();
      await actionFunc();

      const isSignedWithGoogle = await GoogleSignin.isSignedIn();

      if (isSignedWithGoogle) {
        await clearGoogleCredentials();
      }

      clearUserCredentials();

      await messaging().deleteToken();

      const res = await mirrorflyLogout();
      if (res === 200) {
        wait(1000).then(() => {
          logoutClearVariables();
        });
      }

      toggleIsPending();
      setUser(null);
      handleControllersDismiss();
    } catch {
      showErrorToast();
      toggleIsPending();
    }
  }

  function handleNavigatePress(
    route: 'EditProfile' | 'MyFollowings' | 'MyFollowers' | 'Contact'
  ) {
    if (route === 'Contact') {
      navigation.navigate('ContactForm');
    } else {
      navigation.navigate(route);
    }
  }

  function handleSeePhoto() {
    navigation.navigate('ImageGallery', {
      images: [user?.profile_photo!]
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

  useEffect(() => {
    if (route.params?.sentContactEmail) {
      toggleSuccessModalVisible();
    }
  }, [route.params]);

  useEffect(() => {
    setPosts(userPostData?.pages.flatMap(page => page.data.posts) || []);
  }, [userPostData]);

  useEffect(() => {
    setPhotosPosts(photosPostData?.pages.flatMap(page => page) || []);
  }, [photosPostData]);

  useEffect(() => {
    setPhotosVideos(videosPostData?.pages.flatMap(page => page) || []);
  }, [videosPostData]);

  const formatNumber = (num: number | null): string => {
    if (num === null) {
      return '0';
    }

    if (num >= 1000) {
      const formatted = (num / 1000).toFixed(1);
      return `${
        formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted
      }K`;
    }

    return num.toString();
  };

  const allRefetch = () => {
    refetchUserPosts();
    refetchPhotosPosts();
    refetchVideosPosts();
  };

  function renderHeaderItem() {
    return (
      <View>
        {isPending && <LoadingModal />}
        <StyledFastImage
          className='w-full h-[198px] rounded-b-[32px]'
          source={
            user?.wallpaper
              ? { uri: user?.wallpaper }
              : require('assets/images/default-wallpaper.webp')
          }
        />
        <View className='absolute left-4 top-12 z-50'>
          <IconButton
            onPress={handleBack}
            className='w-10 h-10 bg-black/20 backdrop-blur-sm rounded-full'>
            <BackIcon />
          </IconButton>
        </View>
        <View className='absolute z-50 top-[78px] right-4 flex flex-col gap-5'>
          <View className='relative'>
            <IconButton
              onPress={handleSendMenuPress}
              className='w-10 h-10 bg-dark-blue backdrop-blur-[10%] rounded-full z-50'>
              <SendIcon />
            </IconButton>
          </View>
          <View className='relative'>
            <IconButton
              onPress={handleControllersPress}
              className='w-10 h-10 bg-dark-blue backdrop-blur-[10%] rounded-full z-50
           rotate-90'>
              <PointsIcon width={18} height={18} color='white' />
            </IconButton>
          </View>
        </View>
        <View className='mt-[-40px]'>
          <ProfileScreenAvatar
            category={user?.category!}
            onPress={handleSeePhoto}
            imageUrl={user?.profile_photo}
          />
          <Title className='text-2xl text-center mt-4'>{user?.username}</Title>
          <TextPrimary className='text-center text-blue-500 mb-1'>
            @{user?.nickname}
          </TextPrimary>
          {user?.description && (
            <Text className='font-inter text-xs font-medium text-center text-gray-5 mt-1'>
              {user?.description}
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
          <View className='mx-8 rounded-lg flex-row items-center justify-between mt-6'>
            <TouchableOpacity className='items-center'>
              <Text className='font-inter text-base font-medium text-lm-primary'>
                {user?.total_posts}
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-1'>
                Posts
              </Text>
            </TouchableOpacity>
            <View className='h-9 w-[1px] bg-blue-2' />
            <TouchableOpacity
              className='items-center'
              onPress={() => handleNavigatePress('MyFollowers')}>
              <Text className='font-inter text-base font-medium text-lm-primary'>
                {formatNumber(user?.followers as number)}
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-1'>
                Followers
              </Text>
            </TouchableOpacity>
            <View className='h-9 w-[1px] bg-blue-2' />
            <TouchableOpacity
              className='items-center'
              onPress={() => handleNavigatePress('MyFollowings')}>
              <Text className='font-inter text-base font-medium text-lm-primary'>
                {formatNumber(user?.followings as number)}
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-1'>
                Following
              </Text>
            </TouchableOpacity>
            <View className='h-9 w-[1px] bg-blue-2' />
            <TouchableOpacity className='items-center'>
              <Text className='font-inter text-base font-medium text-lm-primary'>
                {user?.total_likes}
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-1'>
                Likes
              </Text>
            </TouchableOpacity>
          </View>
          <View className='flex-row items-center justify-between mt-4 mb-3 px-5'>
            {PROFILE_TAB_BTNS.map(tab => (
              <TouchableOpacity
                key={tab.id}
                className={`flex-1 justify-center items-center border-b h-8 ${
                  tab.id === selectedTabId
                    ? 'border-red-1'
                    : 'border-transparent'
                }`}
                onPress={() =>
                  tab.handleClick ? tab.handleClick() : setSelectedTabId(tab.id)
                }>
                <Text
                  className={`text-xs font-normal ${
                    tab.id === selectedTabId ? 'opacity-100' : 'opacity-30'
                  } text-white`}>
                  {tab.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    );
  }

  const tabData = [
    {
      id: PROFILE_TAB_BTNS[0]?.id,
      data: posts,
      loadMore: loadMoreUsers,
      refetch: refetchUserPosts,
      isLoading: isLoadingUserPost
    },
    {
      id: PROFILE_TAB_BTNS[2]?.id,
      data: photosPosts,
      loadMore: loadMorePhotos,
      refetch: refetchPhotosPosts,
      isLoading: isLoadingPhotosPost
    },
    {
      id: PROFILE_TAB_BTNS[3]?.id,
      data: photosVideos,
      loadMore: loadMoreVideos,
      refetch: refetchVideosPosts,
      isLoading: isLoadingVideosPost
    }
  ];

  const { data, loadMore, refetch, isLoading } = tabData.find(
    tab => tab.id === selectedTabId
  ) || {
    data: [],
    loadMore: () => {},
    refetch: () => {},
    isLoading: false
  };

  async function handleRefetchUser() {
    const res = await getProfile();

    if (res.success && res.data) {
      setUser(res.data);
    }
  }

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

  const memoizedFlashList = useMemo(
    () => (
      <FlashList
        data={data}
        estimatedItemSize={200}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item }) => (
          <View className='px-4'>
            <ProfilePosts
              item={item}
              toggleFeedLike={handleLike}
              toggleFeedComents={handleComents}
              toggleFeedRepost={handleRepost}
              refetch={allRefetch}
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
        onEndReachedThreshold={0.7}
        onRefresh={() => {
          refetch();
          handleRefetchUser();
        }}
        refreshing={isLoading}
      />
    ),
    [
      data,
      isLoading,
      isFetchingNextPage,
      handleLike,
      handleComents,
      handleRepost,
      allRefetch,
      loadMore,
      refetch,
      handleRefetchUser,
      renderHeaderItem
    ]
  );

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor='transparent' />
      {memoizedFlashList}
      <SuccessModal
        isVisible={successModalVisible}
        onClose={toggleSuccessModalVisible}
        message='Message successfully sent'
      />
      <ProfileQr sheetRef={sheetProfileRef} />
      <ProfileReferral sheetRef={sheetReferralRef} />
      <MenuSheet ref={sendMenuSheetRef} height={referralBtns.length * 50}>
        {referralBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <MenuSheet ref={controllersSheetRef} height={controllersBtns.length * 50}>
        {controllersBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title={
          sheetType === 'delete'
            ? 'You are going to delete your account. Are you sure?'
            : 'You are logging out. Are you sure?'
        }
        btnText={sheetType === 'delete' ? 'DELETE' : 'LOGOUT'}
        handleBtnClick={handleConfirm}
        type='bad'
      />
    </SafeAreaView>
  );
}

export default MyProfileScreen;
