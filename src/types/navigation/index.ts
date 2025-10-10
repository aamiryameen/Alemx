import type {
  CompositeScreenProps,
  NavigatorScreenParams
} from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { LocationDataResponse } from 'types/form/adv-form';
import { WalletParamList } from '@app/walletFeature/wallet/navigation/types';
import { ReelCreateData } from 'navigation/screens/add-reel';
import { UserCategory } from 'types/common/UserCategorization';

export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp?: undefined;
  OTP: {
    email: string;
    user_id: string;
  };
  CheckResetPassword: undefined;
  OTPResetPassword: {
    user_id: string;
    identity: string;
  };
  ResetPassword: {
    user_id: string;
    reset_token: string;
  };
  TermsAndConditions: undefined;
  PrivacyPolicy: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  PostDetails: {
    id: string;
  };
};

export type WalletStackParamList = {
  Wallet: undefined;
  EarningHistory: undefined;
};

export type ContactSupportStackParamList = {
  FAQ: undefined;
  ContactForm: undefined;
  ContactSupport: undefined;
};

export type ReelsStackParamList = {
  Reels: {
    initial?: { title: string; svg: React.JSX.Element };
    returnFromMyReels?: boolean;
    type?: 'recommendation' | 'friends';
    addReelAtTop?: string;
    fromDeeplink?: boolean;
  };
  ReelView: { reelId: string };
};

export type ChatsStackParamList = {
  Chats: undefined;
  Messages: {
    userId: string;
    chatUser: string;
    timestamp?: number;
    settingsMessage: {
      message_price: number | null;
      reply_price: number | null;
    };
  };
};

export type ChangePasswordStackParamList = {
  ChangePasswordCurrent: undefined;
  // ChangePasswordEmail: {
  //   current_password: string;
  // };
  ChangePasswordOTP: {
    user_id: string;
    identity: string;
    current_password: string;
  };
  ChangePasswordNew: {
    // current_password: string;
    otp_code: string;
  };
  ChangePasswordSuccess: undefined;
};

export type ChangeEmailStackParamList = {
  OldEmailOTP: undefined;
  AddNewEmail: {
    old_identity_otp_code: string;
  };
  NewEmailOTP: {
    new_identity: string;
    old_identity_otp_code: string;
  };
};

export type MyProfileStackParamList = {
  Profile: {
    sentContactEmail: boolean;
  };
  EditProfile: undefined;
  PaidAttention: undefined;
  ChangePasswordStack: ChangePasswordStackParamList;
  ChangeEmailStack: ChangeEmailStackParamList;
  ContactSupportStack: ContactSupportStackParamList;
  MyFollowings: undefined;
  MyFollowers: undefined;
  ImageGallery: {
    images: string[];
  };
  BlackList: undefined;
  Blacklist: undefined;
  AddToBlacklist: undefined;
  AddPeopleBlacklist: undefined;
  LanguageSettings: undefined;
  addSelectedFriends: undefined;
  AttentionSettings: undefined;
  StarredUsers: undefined;
  SavedPosts: undefined;
  PurchasedContent: undefined;
  NotificationsSettings: undefined;
  ContactSupport: undefined;
  FAQ: undefined;
  ContactForm: undefined;
  MyStoriesScreen: undefined;
  AdsIntensity: undefined;
  Attention: undefined;
  AttentionPrice: undefined;
  AttentionPriceMessage: undefined;
  TransactionHistory: undefined;
  myPrivacySettings: undefined;
  privacySettingDetail: {
    settingId: string;
    settingTitle: string;
    currentValue: string;
    onValueChange?: (newValue: string) => void;
  };
  addPeople: {
    settingId?: string;
    settingTitle?: string;
    onUsersSelected?: (userIds: string[]) => void;
    mode?: 'PRIVACY_BLOCKED_USERS_SETTING' | 
    'BLACKLIST_SETTING' | 
    'PRIVACY_SELECTED_FRIENDS_SETTING'
  };
  myProfileSettings: undefined;
  AboutAlemX: undefined;
  PrivacyPolicy: undefined;
  TermsAndConditions: undefined;
  ChangePasswordCurrent: undefined;
  // ChangePasswordEmail: {
  //   current_password: string;
  // };
  ChangePasswordOTP: {
    user_id: string;
    identity: string;
    current_password: string;
  };
  ChangePasswordNew: {
    current_password: string;
    otp_code: string;
  };
  ChangePasswordSuccess: undefined;
  DeleteAccount: undefined;
  AccountRemoved: undefined;
  PrivacyPolicy: undefined;

};

export type PublicProfileStackParamList = {
  Profile: {
    id: string;
    refcode?: string;
    save?: boolean;
  };
  Followings: {
    user_id: string;
  };
  Followers: {
    user_id: string;
  };
  ImageGallery: {
    images: string[];
  };
};

export type BottomTabsParamList = {
  HomeStack: NavigatorScreenParams<HomeStackParamList>;
  WalletStack: NavigatorScreenParams<WalletParamList>;
  ActionButton: undefined;
  ReelsStack: NavigatorScreenParams<ReelsStackParamList>;
  ChatsStack: NavigatorScreenParams<ChatsStackParamList>;
};

export type RootStackParamList = {
  AuthStack: NavigatorScreenParams<AuthStackParamList>;
  FillProfile?: {
    profileData: {
      nickname: string;
      username: string;
      birthdate: string;
      gender: string;
      profile_photo: string;
    };
  };
  FaceEnrollment: {
    navigateTo: 'WatchAndEarn' | 'Home';
  };
  BottomTabs: NavigatorScreenParams<BottomTabsParamList>;
  WatchAndEarn: undefined;
  AddPost: undefined;
  EditPost: { postId: number };
  AddStory: undefined;
  AddAdv: { postId?: number } | undefined;
  EditAdv: { advId: number };
  AdCampaigns: undefined;
  PreviewCompany: { advId: number };
  RefundCompany: undefined;
  ChoosePublication: undefined;
  ReportProfile: {
    profileId?: number;
    userId?: string;
    username?: string;
    profilePhoto?: string;
    category?: UserCategory;
  };
  ReportDetails: {
    category: {
      id: string;
      title: string;
      description: string;
    };
    userData: {
      profileId?: number;
      userId?: string;
      username?: string;
      profilePhoto?: string;
      category?: UserCategory;
    };
  };
  Stories: {
    id: number;
  };
  MyProfile: NavigatorScreenParams<MyProfileStackParamList>;
  PublicProfile: NavigatorScreenParams<PublicProfileStackParamList>;
  UsersSearch: { hashtag?: string } | undefined;
  Notifications: undefined;
  ImageGallery: {
    images: string[];
  };
  PreviewStory: { userId: string; profileIds: number[] };
  Post: { postId: string };
  BlockAccessStory: { storyId: string };
  AddLocation: {
    handleSaveLocation: (latitude: number, longitude: number) => void;
    location: LocationDataResponse | null;
    screen?: string;
  };
  LocationReels: {
    location: {
      name: string;
      city: string;
      state: string;
      country: string;
      latitude: number;
      longitude: number;
    };
  };
  AddReel: undefined;
  PreviewPublishReels: { reel: ReelCreateData };
  MyReels: { isRefetch?: boolean };
  BalanceDetail: undefined;
  EarningHistory: undefined;
  StatsReel: { url: string; reelId: string; created: string };
  EditReel: { reelId: string; refetch: () => void };
  SelectDraft: undefined;
  CaptionReel: {
    reel: ReelCreateData;
    setReel: (reel: ReelCreateData) => void;
  };
  NotFound: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type TabsScreenProps<T extends keyof BottomTabsParamList> =
  NativeStackScreenProps<BottomTabsParamList, T>;

export type MyProfileStackScreenProps<T extends keyof MyProfileStackParamList> =
  NativeStackScreenProps<MyProfileStackParamList, T>;

export type ReelsStackScreenProps<T extends keyof ReelsStackParamList> =
  NativeStackScreenProps<ReelsStackParamList, T>;

export type PublicProfileStackScreenProps<
  T extends keyof PublicProfileStackParamList
> = NativeStackScreenProps<PublicProfileStackParamList, T>;

export type WalletStackScreenProps<T extends keyof WalletStackParamList> =
  NativeStackScreenProps<WalletStackParamList, T>;

export type ChatsStackScreenProps<T extends keyof ChatsStackParamList> =
  NativeStackScreenProps<ChatsStackParamList, T>;

export type ChangePasswordStackScreenProps<
  T extends keyof ChangePasswordStackParamList
> = NativeStackScreenProps<ChangePasswordStackParamList, T>;

export type ChangeEmailStackScreenProps<
  T extends keyof ChangeEmailStackParamList
> = NativeStackScreenProps<ChangeEmailStackParamList, T>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  NativeStackScreenProps<HomeStackParamList, T>;

export type OTPScreenProps = CompositeScreenProps<
  AuthStackScreenProps<'OTP'> | ChangePasswordStackScreenProps<'ChangePasswordOTP'>,
  RootStackScreenProps<'AuthStack'>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
