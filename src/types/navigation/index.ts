import type {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import type {
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { } from '@react-navigation/bottom-tabs';


export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  SignUp: undefined;
  OTP: {
    email: string;
  };
};

export type HomeStackParamList = {
  Home: undefined;
};

export type WalletStackParamList = {
  Wallet: undefined;
};

export type ReelsStackParamList = {
  Reels: undefined;
};

export type ChatsStackParamList = {
  Chats: undefined;
};

export type BottomTabsParamList = {
  HomeStack: HomeStackParamList;
  WalletStack: WalletStackParamList;
  ActionButton: undefined;
  ReelsStack: ReelsStackParamList;
  ChatsStack: ChatsStackParamList;
};

export type RootStackParamList = {
  AuthStack: NavigatorScreenParams<AuthStackParamList>;
  FillProfile: undefined;
  ProfileFilled: undefined;
  BottomTabs: NavigatorScreenParams<BottomTabsParamList>;
  WatchAndEarn: undefined;
  AddPost: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> =
  NativeStackScreenProps<AuthStackParamList, T>;

export type OTPScreenProps = CompositeScreenProps<
  AuthStackScreenProps<'OTP'>,
  RootStackScreenProps<'AuthStack'>
>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
