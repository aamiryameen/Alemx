import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Text,
  Dimensions,
  Image,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  ALEMX_POINT_SYMBOL,
  ALEMX_REWARD_LABEL,
} from 'lib/constants/alemx-symbol';
import useUser from 'store/user';
import useToggle from 'hooks/useToggle';
import TabButton from 'components/tab-button';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import SuccessModal from 'components/modals/success-modal';
import ProfileInfoItem from 'components/profile-info-item';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import { PROFILE_TAB_BUTTONS } from 'lib/constants/profile-tab-buttons';
import type { MyProfileStackScreenProps } from 'types/navigation';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import { BlurView } from '@react-native-community/blur';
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

function MyProfileScreen({
  navigation,
  route,
}: MyProfileStackScreenProps<'Profile'>) {
  const { top } = useSafeAreaInsets();
  const user = useUser(state => state.user);
  const [selectedTabId, setSelectedTabId] = useState(
    PROFILE_TAB_BUTTONS[0]?.id!,
  );
  const [isActiveSendMenu, setIsActiveSendMenu] = useState<boolean>(false);
  const [isActiveControllersMenu, setIsActiveControllersMenu] =
    useState<boolean>(false);
  const sheetProfileRef = useRef<BottomSheetModal>(null);
  const sheetReferralRef = useRef<BottomSheetModal>(null);

  const { data } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const [successModalVisible, toggleSuccessModalVisible] = useToggle(false);

  const referralBtns: PopupButtonsData[] = [
    {
      icon: <LinkIcon />,
      text: 'Send referral link',
      handleClick: () => {
        sheetReferralRef.current?.present();
        setIsActiveSendMenu(false);
      },
    },
    {
      icon: <ProfileIcon />,
      text: 'Send profile link',
      handleClick: () => {
        sheetProfileRef.current?.present();
        setIsActiveSendMenu(false);
      },
    },
  ];

  const controllersBtns: PopupButtonsData[] = [
    {
      icon: <EditIcon color="rgba(113, 113, 113, 1)" />,
      text: 'Edit Profile',
      handleClick: () => handleNavigatePress('EditProfile'),
    },
    {
      icon: <PurchasedIcon color="#717171" />,
      text: 'Purchased content',
      handleClick: () => {},
    },
    {
      icon: <SavedIcon />,
      text: 'Saved posts',
      handleClick: () => {},
    },
    {
      icon: <EmailIcon />,
      text: 'Contact support',
      handleClick: () => {},
    },
  ];

  function handleNavigatePress(
    route: 'EditProfile' | 'MyFollowings' | 'MyFollowers' | 'Contact',
  ) {
    if (route === 'Contact') {
      navigation.navigate('ContactSupport', {
        screen: 'ContactForm',
      });
    } else {
      navigation.navigate(route);
    }
  }

  function handleSeePhoto() {
    navigation.navigate('ImageGallery', {
      images: [user?.profile_photo!],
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

  return (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor="transparent" />
      <ScrollView className="flex-1" bounces={false}>
        <StyledFastImage
          className="w-full h-[198px] rounded-b-2xl"
          source={
            user?.wallpaper
              ? { uri: user?.wallpaper }
              : require('assets/images/default-wallpaper.webp')
          }
        />
        <IconButton
          onPress={handleBack}
          style={{ top: top + 10 }}
          className="w-10 h-10 absolute left-4">
          <BackIcon />
        </IconButton>
        <View className="absolute z-50 top-[78px] right-4 flex flex-col gap-5">
          <View className="relative">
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
              st="top-[2px] right-[46px] w-[182px] h-[104px]"
              data={referralBtns}
              styles={{ rowGap: 8 }}
            />
          </View>
          <View className="relative">
            <IconButton
              onPress={() => {
                setIsActiveControllersMenu(!isActiveControllersMenu);
                setIsActiveSendMenu(false);
              }}
              className={`w-10 h-10 bg-dark-blue backdrop-blur-[10%] rounded-full z-50 
                border ${
                  isActiveControllersMenu ? 'border-red' : 'border-transparent'
                } rotate-90`}>
              <PointsIcon width={18} height={18} color="white" />
            </IconButton>
            <PopupButtons
              isOpen={isActiveControllersMenu}
              st="top-[2px] right-[46px] w-[182px] h-[184px]"
              data={controllersBtns}
              styles={{ rowGap: 8 }}
            />
          </View>
        </View>
        <View className="bottom-[43px]">
          <ProfileScreenAvatar
            category={user?.category!}
            onPress={handleSeePhoto}
            imageUrl={user?.profile_photo}
          />
          <Title className="text-2xl text-center mt-5">{user?.username}</Title>
          <TextPrimary className="text-center text-light-blue mt-2 mb-5">
            @{user?.nickname}
          </TextPrimary>
          <View className="flex-row items-center justify-center space-x-1">
            <ProfileInfoItem
              title="Followers"
              info={`${user?.followers ?? 0}`}
              onPress={() => handleNavigatePress('MyFollowers')}
            />
            <ProfileInfoItem
              title="Following"
              info={`${user?.followings ?? 0}`}
              onPress={() => handleNavigatePress('MyFollowings')}
            />
          </View>
          <View className="flex-row items-center justify-between mt-10 mb-5 px-5">
            {PROFILE_TAB_BUTTONS.map(tab => (
              <TabButton
                key={tab.id}
                text={tab.text}
                selected={selectedTabId == tab.id}
                count={tab.id == PROFILE_TAB_BUTTONS[2]?.id ? 0 : 1}
                onPress={() => setSelectedTabId(tab.id)}
              />
            ))}
          </View>
          {selectedTabId == PROFILE_TAB_BUTTONS[0]?.id && (
            <View className="px-4">
              <ProfilePosts user={user} />
            </View>
          )}
          {selectedTabId == PROFILE_TAB_BUTTONS[1]?.id && (
            <ProfilePictures imageUrl={user?.profile_photo} />
          )}
        </View>
      </ScrollView>
      <SuccessModal
        isVisible={successModalVisible}
        onClose={toggleSuccessModalVisible}
        message="Message successfully sent"
      />
      <ProfileQr sheetRef={sheetProfileRef} />
      <ProfileReferral sheetRef={sheetReferralRef} />
    </SafeAreaView>
  );
}

export default MyProfileScreen;
