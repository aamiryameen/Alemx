import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Text,
  Dimensions
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';
import { ALEMX_POINT_SYMBOL } from 'lib/constants/alemx-symbol';
import useUser from 'store/user';
import useToggle from 'hooks/useToggle';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import SuccessModal from 'components/modals/success-modal';
import StyledFastImage from 'components/styled/fast-image';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import type { MyProfileStackScreenProps } from 'types/navigation';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ProfileQr from '../profile-qr';
import ProfileReferral from '../profile-referral';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import ProfilePictures from 'components/profile-pictures';
import ProfilePosts from 'components/profile-posts';

import EditIcon from 'assets/svgs/edit.svg';
import LinkIcon from 'assets/svgs/linkLight.svg';
import SendIcon from 'assets/svgs/send.svg';
import ProfileIcon from 'assets/svgs/profileLight.svg';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';
import PurchasedIcon from 'assets/svgs/purchased.svg';
import SavedIcon from 'assets/svgs/saved.svg';
import EmailIcon from 'assets/svgs/email-sec.svg';
import PointsIcon from 'assets/svgs/points.svg';
import PinIcon from 'assets/svgs/pin.svg';
import useUserPosts from 'services/posts/get-user-posts';
import usePhotosPosts from 'services/posts/get-photos-posts';
import LoadingModal from 'components/modals/loading';
import { skipToken } from '@tanstack/react-query';
import useRefetchPhotosPosts from 'services/posts/get-photos-posts';
import { PROFILE_TAB_BUTTONS } from 'lib/constants/profile-tab-buttons';
import useRefetchVideosPosts from 'services/posts/get-videos-posts';
import TextSecondary from 'components/typography/text-secondary';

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
      handleClick: () =>
        //@ts-ignore
        navigation.navigate('MyStories', {
          screen: 'MyStoriesScreen'
        })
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
  const [isActiveSendMenu, setIsActiveSendMenu] = useState<boolean>(false);
  const [isActiveControllersMenu, setIsActiveControllersMenu] =
    useState<boolean>(false);
  const sheetProfileRef = useRef<BottomSheetModal>(null);
  const sheetReferralRef = useRef<BottomSheetModal>(null);
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);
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
  const scrollViewRef = useRef(null);
  const posts = userPostData?.pages.flatMap(page => page.data.posts) || [];
  const photosPosts = photosPostData?.pages.flatMap(page => page) || [];
  const photosVideos = videosPostData?.pages.flatMap(page => page) || [];
  const targetRef = useRef<View>(null);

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

  const referralBtns: PopupButtonsData[] = [
    {
      icon: <LinkIcon />,
      text: 'Send referral link',
      handleClick: () => {
        sheetReferralRef.current?.present();
        setIsActiveSendMenu(false);
      }
    },
    {
      icon: <ProfileIcon />,
      text: 'Send profile link',
      handleClick: () => {
        sheetProfileRef.current?.present();
        setIsActiveSendMenu(false);
      }
    }
  ];

  const controllersBtns: PopupButtonsData[] = [
    {
      icon: <EditIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Edit Profile',
      handleClick: () => handleNavigatePress('EditProfile')
    },
    {
      icon: <PurchasedIcon color='#717171' />,
      text: 'Purchased content',
      handleClick: () => navigation.navigate('PurchasedContent')
    },
    {
      icon: <SavedIcon />,
      text: 'Saved posts',
      handleClick: () => navigation.navigate('SavedPosts')
    },
    {
      icon: <PinIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Pin sections',
      handleClick: () => navigation.navigate('PinSections')
    },
    {
      icon: <EmailIcon />,
      text: 'Contact support',
      // @ts-ignore
      handleClick: () =>
        navigation.navigate('ContactSupport' as any, {
          screen: 'ContactSupportScreen'
        })
    }
  ];

  function handleNavigatePress(
    route: 'EditProfile' | 'MyFollowings' | 'MyFollowers' | 'Contact'
  ) {
    if (route === 'Contact') {
      //@ts-ignore
      navigation.navigate('ContactSupport', {
        screen: 'ContactForm'
      });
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
    navigation.goBack();
  }

  useEffect(() => {
    if (route.params?.sentContactEmail) {
      toggleSuccessModalVisible();
    }
  }, [route.params]);

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      const formatted = (num / 1000).toFixed(1);
      return `${
        formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted
      }K`;
    }
    return num.toString();
  };

  const handleScroll = (event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;

    if (layoutMeasurement.height + contentOffset.y >= contentSize.height - 20) {
      if (selectedTabId === PROFILE_TAB_BTNS[0]?.id) {
        loadMoreUsers();
      }
      if (selectedTabId === PROFILE_TAB_BTNS[2]?.id) {
        loadMorePhotos();
      }
      if (selectedTabId === PROFILE_TAB_BTNS[3]?.id) {
        loadMoreVideos();
      }
    }
  };

  const allRefetch = () => {
    refetchUserPosts();
    refetchPhotosPosts();
    refetchVideosPosts();
  };

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      {(isLoadingUserPost ||
        isFetchingNextPage ||
        isFetchingNextPagePhotos ||
        isFetchingNextPageVideos ||
        isLoadingVideosPost ||
        isLoadingPhotosPost) && <LoadingModal />}
      <StatusBar translucent backgroundColor='transparent' />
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
            user?.wallpaper
              ? { uri: user?.wallpaper }
              : require('assets/images/default-wallpaper.webp')
          }
        />
        <IconButton
          onPress={handleBack}
          style={{ top: top + 10 }}
          className='w-10 h-10 absolute left-4'>
          <BackIcon />
        </IconButton>
        <View className='absolute z-50 top-[78px] right-4 flex flex-col gap-5'>
          <View className='relative'>
            <IconButton
              onPress={() => {
                setIsActiveSendMenu(!isActiveSendMenu);
                setIsActiveControllersMenu(false);
              }}
              className={`w-10 h-10 bg-dark-blue backdrop-blur-[10%] rounded-full z-50
            border ${isActiveSendMenu ? 'border-red' : 'border-transparent'}`}>
              <SendIcon />
            </IconButton>
            <PopupButtons
              isOpen={isActiveSendMenu}
              st='top-[2px] right-[46px] w-[182px] h-[104px]'
              data={referralBtns}
              styles={{ rowGap: 8 }}
            />
          </View>
          <View className='relative'>
            <IconButton
              onPress={() => {
                setIsActiveControllersMenu(!isActiveControllersMenu);
                setIsActiveSendMenu(false);
              }}
              className={`w-10 h-10 bg-dark-blue backdrop-blur-[10%] rounded-full z-50
                border ${
                  isActiveControllersMenu ? 'border-red' : 'border-transparent'
                } rotate-90`}>
              <PointsIcon width={18} height={18} color='white' />
            </IconButton>
            <PopupButtons
              isOpen={isActiveControllersMenu}
              st='top-[2px] right-[46px] w-[182px] h-auto'
              data={controllersBtns}
              styles={{ rowGap: 8 }}
            />
          </View>
        </View>
        <View className='bottom-[43px]'>
          <ProfileScreenAvatar
            category={user?.category!}
            onPress={handleSeePhoto}
            imageUrl={user?.profile_photo}
          />
          <Title className='text-2xl text-center mt-4'>{user?.username}</Title>
          {user?.description && (
            <Text className='font-inter text-xs font-medium text-center text-gray-5 mt-1'>
              {user?.description}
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
                {user?.total_posts || 0}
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
                {formatNumber(user?.followers || 0)}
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
                {formatNumber(user?.followings || 0)}
              </Text>
              <Text className='font-inter text-xs font-normal text-gray-1'>
                Following
              </Text>
            </TouchableOpacity>
            <View className='h-9 w-[1px] bg-blue-2' />
            <TouchableOpacity className='items-center'>
              <Text className='font-inter text-base font-medium text-lm-primary'>
                {user?.total_likes || 0}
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
          {selectedTabId === PROFILE_TAB_BTNS[0]?.id && (
            <>
              {posts.length > 0 ? (
                <View className='px-4'>
                  {posts?.map((item, index) => (
                    <ProfilePosts
                      key={index}
                      item={item}
                      activeMenuId={activeMenuId}
                      setActiveMenuId={setActiveMenuId}
                      refetch={allRefetch}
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
          {selectedTabId == PROFILE_TAB_BTNS[2]?.id && (
            <>
              {photosPosts.length > 0 ? (
                <View className='px-4'>
                  {photosPosts?.map((item, index) => (
                    <ProfilePosts
                      key={index}
                      item={item}
                      activeMenuId={activeMenuId}
                      setActiveMenuId={setActiveMenuId}
                      refetch={allRefetch}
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
          {selectedTabId == PROFILE_TAB_BTNS[3]?.id && (
            <View className='px-4'>
              <>
                {photosVideos.length > 0 ? (
                  <View className='px-4'>
                    {photosVideos?.map((item, index) => (
                      <ProfilePosts
                        key={index}
                        item={item}
                        activeMenuId={activeMenuId}
                        setActiveMenuId={setActiveMenuId}
                        refetch={allRefetch}
                      />
                    ))}
                  </View>
                ) : (
                  <TextSecondary className='text-center flex-1 mt-2'>
                    No results found
                  </TextSecondary>
                )}
              </>
            </View>
          )}
          <View ref={targetRef} className='h-[5px]' />
        </View>
      </ScrollView>
      <SuccessModal
        isVisible={successModalVisible}
        onClose={toggleSuccessModalVisible}
        message='Message successfully sent'
      />
      <ProfileQr sheetRef={sheetProfileRef} />
      <ProfileReferral sheetRef={sheetReferralRef} />
    </SafeAreaView>
  );
}

export default MyProfileScreen;
