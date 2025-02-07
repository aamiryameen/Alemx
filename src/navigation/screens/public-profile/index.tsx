import React, { useCallback, useRef, useState } from 'react';

import {
  View,
  StatusBar,
  ScrollView,
  BackHandler,
  Text,
  TouchableOpacity
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';

import { CommonActions, useFocusEffect } from '@react-navigation/native';
import { Portal } from '@gorhom/portal';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import useUser from 'store/user';
import useProfileById from 'services/user/use-profile-by-id';
import useQRLink from 'services/user/use-qr-link';
import { blockUser } from 'services/user/block-user';
import useUserPosts from 'services/posts/get-user-posts';

import PublicProfileChatButton from './chat';
import PublicProfileFollowButton from './follow';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import Title from 'components/typography/title';
import IconButton from 'components/icon-button';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import NoticeModal from 'components/NoticeModal';
import LoadingModal from 'components/modals/loading';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import ShareLinks from 'components/shareLinks';
import StyledFastImage from 'components/styled/fast-image';

import type { PublicProfileStackScreenProps } from 'types/navigation';

import BackIcon from 'assets/svgs/arrow-left-sec.svg';
import PointsIcon from 'assets/svgs/points.svg';
import BlockIcon from 'assets/svgs/block.svg';
import MoneyIcon from 'assets/svgs/money.svg';
import ShareIcon from 'assets/svgs/share-story.svg';
import SendMoneyIcon from 'assets/svgs/send-money.svg';
import ReceiveMoneyIcon from 'assets/svgs/receive-money.svg';

import { IS_ANDROID } from 'lib/constants/platform';
import { ALEMX_REWARD_LABEL } from 'lib/constants/alemx-symbol';
import { PROFILE_TAB_BUTTONS } from 'lib/constants/profile-tab-buttons';
import { showSuccessToast } from 'lib/utils/toast';
import ProfilePosts from 'components/profile-posts';
import TextSecondary from 'components/typography/text-secondary';
import useRefetchPhotosPosts from 'services/posts/get-photos-posts';
import useRefetchVideosPosts from 'services/posts/get-videos-posts';

function PublicProfileScreen({
  route,
  navigation
}: PublicProfileStackScreenProps<'Profile'>) {
  const id = route.params?.id;
  const save = route.params?.save;
  const [isVisibleMenu, setIsVisibleMenu] = useState<boolean>(false);
  const [selectedTabId, setSelectedTabId] = useState(
    PROFILE_TAB_BUTTONS[0]?.id!
  );
  const user = useUser(state => state.user);
  const { data: publicUser, isLoading } = useProfileById({ id, save });
  const { top } = useSafeAreaInsets();
  const isOwner = user?.user_id == id;
  const [isVisibleNotice, setIsVisibleNotice] = useState<boolean>(false);
  const sheetRef = useRef<BottomSheetModal>(null);
  const profileBtns: PopupButtonsData[] = [
    {
      icon: <BlockIcon />,
      text: 'Block User',
      handleClick: () => handleVisibleNotice()
    },
    {
      icon: <MoneyIcon color='#717171' />,
      text: 'Attention Price',
      handleClick: () => {}
    },
    {
      icon: <ShareIcon color='rgba(113, 113, 113, 1)' width={24} height={24} />,
      text: 'Share Profile',
      handleClick: () => handleOpenSheet()
    },
    {
      icon: <SendMoneyIcon />,
      text: 'Send Money',
      handleClick: () => {}
    },
    {
      icon: <ReceiveMoneyIcon />,
      text: 'Receive Money',
      handleClick: () => {}
    }
  ];
  const { data: dataQr } = useQRLink();
  const referralLink = dataQr?.data?.link;
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);
  const scrollViewRef = useRef(null);
  const targetRef = useRef<View>(null);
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
  const posts = userPostData?.pages.flatMap(page => page.data.posts) || [];
  const photosPosts = photosPostData?.pages.flatMap(page => page) || [];
  const photosVideos = videosPostData?.pages.flatMap(page => page) || [];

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
    setIsVisibleMenu(false);
  }, []);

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

  const handleVisibleNotice = () => {
    setIsVisibleNotice(true);
    setIsVisibleMenu(false);
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      const formatted = (num / 1000).toFixed(1);
      return `${
        formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted
      }K`;
    }
    return num.toString();
  };

  const handleCloseSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const handleBlockUser = async () => {
    try {
      await blockUser(publicUser?.id as string);
      setIsVisibleNotice(false);
      showSuccessToast('User successfully blocked');
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  const handleScroll = (event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 20) {
      if (selectedTabId === PROFILE_TAB_BUTTONS[0]?.id) {
        loadMoreUsers();
      }
      if (selectedTabId === PROFILE_TAB_BUTTONS[1]?.id) {
        loadMorePhotos();
      }
      if (selectedTabId === PROFILE_TAB_BUTTONS[2]?.id) {
        loadMoreVideos();
      }
    }
  };

  console.log('photosPosts: ' + JSON.stringify(photosPosts, null, 2));

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor='transparent' />
      {isLoading && <LoadingModal />}
      {!isLoading && publicUser && (
        // <ScrollView className='flex-1' bounces={false}>
        <ScrollView
          className='flex-1'
          bounces={false}
          ref={scrollViewRef}
          contentContainerStyle={{ paddingBottom: 0, marginBottom: 0 }}
          onScroll={handleScroll}
          scrollEventThrottle={16}>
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
          <View className='bottom-[43px]'>
            <ProfileScreenAvatar
              onPress={handleAvatarPress}
              category={publicUser?.category}
              imageUrl={publicUser?.profile_photo}
            />
            <Title className='text-2xl text-center mt-4'>
              {publicUser?.username}
            </Title>
            {publicUser?.description && (
              <Text className='font-inter text-xs font-medium text-center text-gray-5 mt-1'>
                {publicUser?.description}
              </Text>
            )}
            <View className='mx-4 bg-dark-blue-3 py-4 px-[10px] rounded-lg flex-row items-center justify-between mt-6'>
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
            </View>
            <View className='mx-8 rounded-lg flex-row items-center justify-between mt-6'>
              <TouchableOpacity className='items-center'>
                <Text className='font-inter text-base font-medium text-lm-primary'>
                  {publicUser?.total_posts || 0}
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
                  {formatNumber(publicUser?.followers || 0)}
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
                  {formatNumber(publicUser?.followings || 0)}
                </Text>
                <Text className='font-inter text-xs font-normal text-gray-1'>
                  Following
                </Text>
              </TouchableOpacity>
              <View className='h-9 w-[1px] bg-blue-2' />
              <TouchableOpacity className='items-center'>
                <Text className='font-inter text-base font-medium text-lm-primary'>
                  {publicUser?.total_likes || 0}
                </Text>
                <Text className='font-inter text-xs font-normal text-gray-1'>
                  Likes
                </Text>
              </TouchableOpacity>
            </View>
            {!isOwner && (
              <View className='flex-row items-center mx-4 mt-6'>
                <PublicProfileFollowButton
                  userId={id}
                  username={publicUser?.username}
                  isFollowing={publicUser?.is_following}
                />
                <PublicProfileChatButton userId={id} />
                <IconButton
                  className='relative border border-red-3 h-12 w-12 rounded-lg ml-4'
                  onPress={() => setIsVisibleMenu(!isVisibleMenu)}>
                  <PointsIcon color='white' width={24} height={24} />
                </IconButton>
                <Portal>
                  <View
                    style={{
                      position: 'absolute',
                      top: 350,
                      right: 250,
                      zIndex: 50
                    }}>
                    <PopupButtons
                      isOpen={isVisibleMenu}
                      data={profileBtns}
                      styles={{ rowGap: 8 }}
                      st=''
                    />
                  </View>
                </Portal>
              </View>
            )}
            {!publicUser?.private_profile && (
              <>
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
                          tab.id === selectedTabId
                            ? 'opacity-100'
                            : 'opacity-30'
                        } text-white`}>
                        {tab.text}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {selectedTabId === PROFILE_TAB_BUTTONS[0]?.id && (
                  <>
                    {posts.length > 0 ? (
                      <View className='px-4'>
                        {posts?.map((item, index) => (
                          <ProfilePosts
                            key={index}
                            item={item}
                            activeMenuId={activeMenuId}
                            setActiveMenuId={setActiveMenuId}
                            refetch={() => {}}
                            isPublic
                          />
                        ))}
                      </View>
                    ) : (
                      <TextSecondary className='text-center flex-1 mt-2'>
                        No results found
                      </TextSecondary>
                    )}
                  </>
                )}
                {selectedTabId === PROFILE_TAB_BUTTONS[1]?.id && (
                  <>
                    {photosPosts.length > 0 ? (
                      <View className='px-4'>
                        {photosPosts?.map((item, index) => (
                          <ProfilePosts
                            key={index}
                            item={item}
                            activeMenuId={activeMenuId}
                            setActiveMenuId={setActiveMenuId}
                            refetch={() => {}}
                            isPublic
                          />
                        ))}
                      </View>
                    ) : (
                      <TextSecondary className='text-center flex-1 mt-2'>
                        No results found
                      </TextSecondary>
                    )}
                  </>
                )}
                {selectedTabId === PROFILE_TAB_BUTTONS[2]?.id && (
                  <>
                    {photosVideos.length > 0 ? (
                      <View className='px-4'>
                        {photosVideos?.map((item, index) => (
                          <ProfilePosts
                            key={index}
                            item={item}
                            activeMenuId={activeMenuId}
                            setActiveMenuId={setActiveMenuId}
                            refetch={() => {}}
                            isPublic
                          />
                        ))}
                      </View>
                    ) : (
                      <TextSecondary className='text-center flex-1 mt-2'>
                        No results found
                      </TextSecondary>
                    )}
                  </>
                )}
                <View ref={targetRef} className='h-[5px]' />
              </>
            )}
          </View>
        </ScrollView>
      )}
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title='Are you sure you want to block this user?'
        btnText='Yes, block'
        handleBtnClick={handleBlockUser}
        type='bad'
      />
      <ActionSheet ref={sheetRef} height={176} isLine>
        <View className='flex-1 max-h-[155px] pt-4'>
          <ShareLinks
            referralLink={referralLink}
            title='Share profile'
            gapInside={25}
            handleCloseSheet={handleCloseSheet}
          />
        </View>
      </ActionSheet>
    </SafeAreaView>
  );
}

export default PublicProfileScreen;
