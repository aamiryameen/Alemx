import type { AccountStatus } from 'types/base/AccountStatus';

export type User = {
  id: string; 
  nickname: string;
  username: string;
  birthdate: string;
  email: string;
  gender: string,
  profile_photo: string;
  wallpaper: string | null;
  ref_code: string,
  user_group: string,
  updated: number;
  created: number;
  followers: number;
  followings: number;
  is_following: boolean;
  total_earned: number;
  account_status: AccountStatus;
};
