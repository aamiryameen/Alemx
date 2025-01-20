import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Text,
  Dimensions,
  Image,
  findNodeHandle,
  UIManager,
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
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import SuccessModal from 'components/modals/success-modal';
import ProfileInfoItem from 'components/profile-info-item';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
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

export interface PostData {
  id: number;
  caption: string;
  paid_caption: string | null;
  allow_comments: boolean;
  created: string;
  status: string;
  post_id: string;
  user_id: number;
  view_count: number;
  profile_data: {
    username: string;
    nickname: string;
    profile_photo: string | null;
  };
  post_images: {
    id: number;
    image_id: number;
    post_id: number;
    images: {
      id: number;
      is_paid: boolean;
      filter: string | null;
      image_url: string;
      payment_data: {
        price: number | null;
        asset: string | null;
      };
    };
  }[];
}

interface TempPostData {
  success: boolean;
  data: {
    posts: PostData[];
    total_posts: number;
  };
}

function MyProfileScreen({
  navigation,
  route,
}: MyProfileStackScreenProps<'Profile'>) {
  const { top } = useSafeAreaInsets();
  const user = useUser(state => state.user);
  const PROFILE_TAB_BTNS = [
    {
      id: 0,
      text: 'All posts',
    },
    {
      id: 1,
      text: 'Stories',
      handleClick: () =>
        //@ts-ignore
        navigation.navigate('MyStories', {
          screen: 'MyStoriesScreen',
        }),
    },
    {
      id: 2,
      text: 'Pictures',
    },
    {
      id: 3,
      text: 'Videos',
    },
  ];
  const [selectedTabId, setSelectedTabId] = useState(PROFILE_TAB_BTNS[0]?.id!);
  const [isActiveSendMenu, setIsActiveSendMenu] = useState<boolean>(false);
  const [isActiveControllersMenu, setIsActiveControllersMenu] =
    useState<boolean>(false);
  const sheetProfileRef = useRef<BottomSheetModal>(null);
  const sheetReferralRef = useRef<BottomSheetModal>(null);
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);

  const { data } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const tempPostData: TempPostData = {
    success: true,
    data: {
      posts: [
        {
          id: 4,
          caption:
            'test2test2te st2test2test2test 2test2test2test2te st2test2test2te st2test2test2test2t est2test2 test2test2te st2test2t est2test2test2t est2test2t est2test2',
          paid_caption: 'test3',
          allow_comments: true,
          created: '2025-01-13T11:52:04.683045',
          status: 'PUBLISHED',
          post_id: 'a6c166a2f2a6496ab9c596ffddc9eea4',
          user_id: 2,
          view_count: 0,
          profile_data: {
            username: 'abc',
            nickname: 'abc',
            profile_photo: null,
          },
          post_images: [
            {
              id: 2,
              image_id: 1,
              post_id: 4,
              images: {
                id: 1,
                is_paid: false,
                filter: null,
                image_url:
                  'https://dpgpxxmt6druy.cloudfront.net/photos/326319c54cd746f0bac3ff52532ff8d5/posts/unpaid/4e7eb990.png',
                payment_data: {
                  price: null,
                  asset: null,
                },
              },
            },
            {
              id: 1,
              image_id: 1,
              post_id: 4,
              images: {
                id: 1,
                is_paid: false,
                filter: null,
                image_url:
                  'https://dpgpxxmt6druy.cloudfront.net/photos/326319c54cd746f0bac3ff52532ff8d5/posts/unpaid/4e7eb990.png',
                payment_data: {
                  price: null,
                  asset: null,
                },
              },
            },

            {
              id: 2,
              image_id: 1,
              post_id: 4,
              images: {
                id: 1,
                is_paid: false,
                filter: null,
                image_url:
                  'https://dpgpxxmt6druy.cloudfront.net/photos/326319c54cd746f0bac3ff52532ff8d5/posts/unpaid/4e7eb990.pdf',
                payment_data: {
                  price: null,
                  asset: null,
                },
              },
            },
          ],
        },
        {
          id: 5,
          caption: 'dfvgbhnj',
          paid_caption: null,
          allow_comments: false,
          created: '2025-01-13T12:44:49.127800',
          status: 'PUBLISHED',
          post_id: '6fec6c75620d49aeb472a306499eb5c7',
          user_id: 2,
          view_count: 0,
          profile_data: {
            username: 'abc',
            nickname: 'abc',
            profile_photo:
              'https://cdn.britannica.com/95/94195-050-FCBF777E/Golden-Gate-Bridge-San-Francisco.jpg',
          },
          post_images: [
            {
              id: 3,
              image_id: 2,
              post_id: 4,
              images: {
                id: 2,
                is_paid: true,
                filter: null,
                image_url:
                  'https://dpgpxxmt6druy.cloudfront.net/photos/326319c54cd746f0bac3ff52532ff8d5/posts/unpaid/e011e822.png',
                payment_data: {
                  price: 100.0,
                  asset: 'ALEM',
                },
              },
            },
            {
              id: 3,
              image_id: 2,
              post_id: 4,
              images: {
                id: 2,
                is_paid: true,
                filter: null,
                image_url:
                  'https://dpgpxxmt6druy.cloudfront.net/photos/326319c54cd746f0bac3ff52532ff8d5/posts/unpaid/e011e822.png',
                payment_data: {
                  price: 100.0,
                  asset: 'ALEM',
                },
              },
            },
          ],
        },
      ],
      total_posts: 2,
    },
  };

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
      handleClick: () => navigation.navigate('SavedPosts'),
    },
    {
      icon: <EmailIcon />,
      text: 'Contact support',
      // @ts-ignore
      handleClick: () =>
        navigation.navigate('ContactSupport' as any, {
          screen: 'ContactSupportScreen',
        }),
    },
  ];

  function handleNavigatePress(
    route: 'EditProfile' | 'MyFollowings' | 'MyFollowers' | 'Contact',
  ) {
    if (route === 'Contact') {
      //@ts-ignore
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

  const formatNumber = (num: number): string => {
    if (num >= 1000) {
      const formatted = (num / 1000).toFixed(1);
      return `${
        formatted.endsWith('.0') ? formatted.slice(0, -2) : formatted
      }K`;
    }
    return num.toString();
  };

  return (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor="transparent" />
      <ScrollView className="flex-1" bounces={false}>
        <StyledFastImage
          className="w-full h-[198px] rounded-b-[32px]"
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
          <Title className="text-2xl text-center mt-4">{user?.username}</Title>
          <Text className="font-inter text-xs font-medium text-center text-gray-5 mt-1">
            Blender Art 3d Designer
          </Text>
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
                149
              </Text>
              <Text className="font-inter text-xs font-normal text-gray-1">
                Posts
              </Text>
            </TouchableOpacity>
            <View className="h-9 w-[1px] bg-blue-2" />
            <TouchableOpacity
              className="items-center"
              onPress={() => handleNavigatePress('MyFollowers')}>
              <Text className="font-inter text-base font-medium text-lm-primary">
                {formatNumber(user?.followers || 0)}
              </Text>
              <Text className="font-inter text-xs font-normal text-gray-1">
                Followers
              </Text>
            </TouchableOpacity>
            <View className="h-9 w-[1px] bg-blue-2" />
            <TouchableOpacity
              className="items-center"
              onPress={() => handleNavigatePress('MyFollowings')}>
              <Text className="font-inter text-base font-medium text-lm-primary">
                {formatNumber(user?.followings || 0)}
              </Text>
              <Text className="font-inter text-xs font-normal text-gray-1">
                Following
              </Text>
            </TouchableOpacity>
            <View className="h-9 w-[1px] bg-blue-2" />
            <TouchableOpacity className="items-center">
              <Text className="font-inter text-base font-medium text-lm-primary">
                524
              </Text>
              <Text className="font-inter text-xs font-normal text-gray-1">
                Likes
              </Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row items-center justify-between mt-4 mb-5 px-5">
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
          {selectedTabId == PROFILE_TAB_BTNS[0]?.id && (
            <View className="px-4" style={{ rowGap: 16 }}>
              {tempPostData.data.posts.map((item, index) => (
                <ProfilePosts
                  item={item}
                  activeMenuId={activeMenuId}
                  setActiveMenuId={setActiveMenuId}
                  //@ts-ignore
                  navigation={navigation}
                />
              ))}
            </View>
          )}
          {selectedTabId == PROFILE_TAB_BTNS[2]?.id && (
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
