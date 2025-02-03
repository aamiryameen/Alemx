import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  StatusBar,
  ScrollView,
  BackHandler,
  Text,
  TouchableOpacity,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { CommonActions, useFocusEffect } from '@react-navigation/native';

import useUser from 'store/user';
import Title from 'components/typography/title';
import IconButton from 'components/icon-button';
import PublicProfileFollowButton from './follow';
import { IS_ANDROID } from 'lib/constants/platform';
import LoadingModal from 'components/modals/loading';
import ProfileInfoItem from 'components/profile-info-item';
import StyledFastImage from 'components/styled/fast-image';
import { ALEMX_REWARD_LABEL } from 'lib/constants/alemx-symbol';
import TextPrimary from 'components/typography/text-primary';
import useProfileById from 'services/user/use-profile-by-id';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import { PROFILE_TAB_BUTTONS } from 'lib/constants/profile-tab-buttons';
import type { PublicProfileStackScreenProps } from 'types/navigation';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';
import ProfilePictures from 'components/profile-pictures';
import PointsIcon from 'assets/svgs/points.svg';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import BlockIcon from 'assets/svgs/block.svg';
import MoneyIcon from 'assets/svgs/money.svg';
import ShareIcon from 'assets/svgs/share-story.svg';
import SendMoneyIcon from 'assets/svgs/send-money.svg';
import ReceiveMoneyIcon from 'assets/svgs/receive-money.svg';
import { Portal } from '@gorhom/portal';
import NoticeModal from 'components/NoticeModal';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import ShareLinks from 'components/shareLinks';
import useQRLink from 'services/user/use-qr-link';
import { blockUser } from 'services/user/block-user';
import { showSuccessToast } from 'lib/utils/toast';

function PublicProfileScreen({
  route,
  navigation,
}: PublicProfileStackScreenProps<'Profile'>) {
  const id = route.params?.id;
  const save = route.params?.save;
  const [isVisibleMenu, setIsVisibleMenu] = useState<boolean>(false);
  const [selectedTabId, setSelectedTabId] = useState(
    PROFILE_TAB_BUTTONS[0]?.id!,
  );
  const user = useUser(state => state.user);
  const { data: publicUser, isLoading } = useProfileById({ id, save });
  const { top } = useSafeAreaInsets();
  const isOwner = user?.id == id;
  const [isVisibleNotice, setIsVisibleNotice] = useState<boolean>(false);
  const sheetRef = useRef<BottomSheetModal>(null);
  const profileBtns: PopupButtonsData[] = [
    {
      icon: <BlockIcon />,
      text: 'Block User',
      handleClick: () => handleVisibleNotice(),
    },
    {
      icon: <MoneyIcon color="#717171" />,
      text: 'Attention Price',
      handleClick: () => {},
    },
    {
      icon: <ShareIcon color="rgba(113, 113, 113, 1)" width={24} height={24} />,
      text: 'Share Profile',
      handleClick: () => handleOpenSheet(),
    },
    {
      icon: <SendMoneyIcon />,
      text: 'Send Money',
      handleClick: () => {},
    },
    {
      icon: <ReceiveMoneyIcon />,
      text: 'Receive Money',
      handleClick: () => {},
    },
  ];
  const { data: dataQr } = useQRLink();
  const referralLink = dataQr?.data?.link;
  // const isPrivateProfile = true;

  const handleOpenSheet = useCallback(() => {
    sheetRef.current?.present();
    setIsVisibleMenu(false);
  }, []);

  function handleAvatarPress() {
    navigation.navigate('ImageGallery', {
      images: [publicUser?.profile_photo!],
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
      user_id: id,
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
                    routes: [{ name: 'Home' }],
                  },
                },
              ],
            },
          },
        ],
      }),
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
        onBackPress,
      );

      return () => subscription.remove();
    }, [navigation]),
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

  return (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor="transparent" />
      {isLoading && <LoadingModal />}
      {!isLoading && publicUser && (
        <ScrollView className="flex-1" bounces={false}>
          <StyledFastImage
            className="w-full h-[198px] rounded-b-[32px]"
            source={
              publicUser?.wallpaper
                ? { uri: publicUser?.wallpaper }
                : require('assets/images/default-wallpaper.webp')
            }
          />
          <IconButton
            onPress={handleBack}
            style={{ top: top + (IS_ANDROID ? 10 : 0) }}
            className="w-10 h-10 absolute left-4 ">
            <BackIcon />
          </IconButton>
          <View className="bottom-[43px]">
            <ProfileScreenAvatar
              onPress={handleAvatarPress}
              category={publicUser?.category}
              imageUrl={publicUser?.profile_photo}
            />
            <Title className="text-2xl text-center mt-4">
              {publicUser?.username}
            </Title>
            {publicUser?.description && (
              <Text className="font-inter text-xs font-medium text-center text-gray-5 mt-1">
                {publicUser?.description}
              </Text>
            )}
            <View className="mx-4 bg-dark-blue-3 py-4 px-[10px] rounded-lg flex-row items-center justify-between mt-6">
              <View className="w-1/3 items-center">
                <Text className="font-inter text-2xl font-medium text-lm-primary">
                  *****
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-1 mt-[-5px]">
                  Balance
                </Text>
              </View>
              <View className="w-1/3 items-center">
                <Text className="font-inter text-2xl font-medium text-lm-primary">
                  *****
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-1 mt-[-5px]">
                  Last month profit
                </Text>
              </View>
              <View className="w-1/3 items-center">
                <Text className="font-inter text-2xl font-medium text-lm-primary">
                  *****
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-1 mt-[-5px]">
                  Total earned
                </Text>
              </View>
            </View>
            <View className="mx-8 rounded-lg flex-row items-center justify-between mt-6">
              <TouchableOpacity className="items-center">
                <Text className="font-inter text-base font-medium text-lm-primary">
                  {publicUser?.total_posts}
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-1">
                  Posts
                </Text>
              </TouchableOpacity>
              <View className="h-9 w-[1px] bg-blue-2" />
              <TouchableOpacity
                className="items-center"
                onPress={() => handleNavigatePress('Followers')}>
                <Text className="font-inter text-base font-medium text-lm-primary">
                  {formatNumber(publicUser?.followers || 0)}
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-1">
                  Followers
                </Text>
              </TouchableOpacity>
              <View className="h-9 w-[1px] bg-blue-2" />
              <TouchableOpacity
                className="items-center"
                onPress={() => handleNavigatePress('Followings')}>
                <Text className="font-inter text-base font-medium text-lm-primary">
                  {formatNumber(publicUser?.followings || 0)}
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-1">
                  Following
                </Text>
              </TouchableOpacity>
              <View className="h-9 w-[1px] bg-blue-2" />
              <TouchableOpacity className="items-center">
                <Text className="font-inter text-base font-medium text-lm-primary">
                  {publicUser?.total_likes}
                </Text>
                <Text className="font-inter text-xs font-normal text-gray-1">
                  Likes
                </Text>
              </TouchableOpacity>
            </View>
            {!isOwner && (
              <View className="flex-row items-center mx-4 mt-6">
                <PublicProfileFollowButton
                  userId={id}
                  username={publicUser?.username}
                  isFollowing={publicUser?.is_following}
                />
                <TouchableOpacity className="rounded-lg justify-center items-center h-12 border border-red-2 flex-1 ml-4">
                  <Text className="font-inter text-sm font-semibold text-lm-primary">
                    MESSAGE
                  </Text>
                </TouchableOpacity>
                <IconButton
                  className="relative border border-red-3 h-12 w-12 rounded-lg ml-4"
                  onPress={() => setIsVisibleMenu(!isVisibleMenu)}>
                  <PointsIcon color="white" width={24} height={24} />
                </IconButton>
                <Portal>
                  <View
                    style={{
                      position: 'absolute',
                      top: 350,
                      right: 250,
                      zIndex: 50,
                    }}>
                    <PopupButtons
                      isOpen={isVisibleMenu}
                      data={profileBtns}
                      styles={{ rowGap: 8 }}
                      st=""
                    />
                  </View>
                </Portal>
              </View>
            )}
            {!publicUser?.private_profile && (
              <>
                <View className="flex-row items-center justify-between mt-6 mb-5 px-5">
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
                <ProfilePictures
                  imageUrl={
                    selectedTabId == PROFILE_TAB_BUTTONS[1]?.id
                      ? publicUser?.profile_photo
                      : undefined
                  }
                />
              </>
            )}
          </View>
        </ScrollView>
      )}
      <NoticeModal
        isOpen={isVisibleNotice}
        setIsOpen={setIsVisibleNotice}
        title="Are you sure you want to block this user?"
        btnText="Yes, block"
        handleBtnClick={handleBlockUser}
        type="bad"
      />
      <ActionSheet ref={sheetRef} height={176} isLine>
        <View className="flex-1 max-h-[155px] pt-4">
          <ShareLinks
            referralLink={referralLink}
            title="Share profile"
            gapInside={25}
            handleCloseSheet={handleCloseSheet}
          />
        </View>
      </ActionSheet>
    </SafeAreaView>
  );
}

export default PublicProfileScreen;
