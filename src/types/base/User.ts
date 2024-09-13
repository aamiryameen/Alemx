import type { BaseEntity } from 'types/common/BaseEntity';
import type { AccountStatus } from 'types/base/AccountStatus';
import { USER_CATEGORIZATION_COLORS } from 'lib/user-categorization';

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
  category: keyof typeof USER_CATEGORIZATION_COLORS;
};
