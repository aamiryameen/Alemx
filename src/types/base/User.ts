import type { BaseEntity } from 'types/common/BaseEntity';
import type { AccountStatus } from 'types/base/AccountStatus';
import type { UserCategory } from 'types/common/UserCategorization';

export type User = BaseEntity & {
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
  followers: number;
  followings: number;
  is_following: boolean;
  total_earned: number;
  account_status: AccountStatus;
  auth_type: 'internal' | 'apple' | 'google';
  category: UserCategory;
};
