import type { BaseEntity } from 'types/common/BaseEntity';
import type { AccountStatus } from 'types/base/AccountStatus';
import type { UserCategory } from 'types/common/UserCategorization';

// export type User = BaseEntity & {
//   id: string;
//   nickname: string;
//   username: string;
//   birthdate: string;
//   email: string;
//   gender: string,
//   profile_photo: string;
//   wallpaper: string | null;
//   ref_code: string,
//   user_group: string,
//   followers: number;
//   followings: number;
//   is_following: boolean;
//   total_earned: number;
//   account_status: AccountStatus;
//   auth_type: 'internal' | 'apple' | 'google';
//   category: UserCategory;
// };
export type User = BaseEntity & {
  id: string;
  username: string;
  nickname: string;
  birthdate: string | null;
  gender: 'male' | 'female';
  email: string;
  phone: string | null;
  description: string | null;
  account_status: string;
  kyc_status: string;
  role: string;
  ref_code: string;
  created: number;
  updated: number;
  followings: number;
  followers: number;
  total_earned: number | null;
  auth_type: 'internal' | 'apple' | 'google' | 'facebook' | 'twitter';
  kyc_reject_labels: string | null;
  profile_photo: string;
  wallpaper: string | null;
  category: UserCategory;
  private_profile: boolean;
  show_my_stars: boolean;
  show_when_i_type: boolean;
  show_balance: boolean;
  show_last_mounth_profit: boolean;
  show_total_earned: boolean;
  show_online: boolean;
  show_no_one_sees_when_you_were_last_online: boolean;
};
