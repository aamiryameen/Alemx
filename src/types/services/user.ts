import type { User } from 'types/base/User';
import type { BaseEntity } from 'types/common/BaseEntity';
import type { BaseApiResponse } from 'types/common/BaseApiResponse';
import type { UserCategory } from 'types/common/UserCategorization';
import type { ChangeIdentityFormData } from 'types/form/change-email';

export type RegisterRequestParams = {
  identity: string;
  password: string;
};

export type VerifyRequestParams = {
  user_id: string;
  email_otp_code: string;
};

export type EditProfileReqResponse = {
  user: User;
};

export type LoginReqResponse = {
  data: User;
  success: boolean;
};

export type ChangePasswordReqParams = {
  new_password: string;
  current_password: string;
  otp_code: string;
};

export type ChangeIdentityReqParams = ChangeIdentityFormData & {
  old_identity_otp_code: string;
  new_identity_otp_code: string;
};

export type ChangeIdentityRes = {
  success: boolean;
  data: {
    user_id: string;
    new_identity: string;
  };
};

export type OAUTH_PROVIDERTYPE = 'google' | 'apple' | 'facebook' | 'twitter';

export type OauthLoginReqData = {
  provider: OAUTH_PROVIDERTYPE;
  user_id: string;
  authorization_code?: string | null;
};

export type OauthRegisterReqData = OauthLoginReqData & {
  username: string;
  email: string;
  phone: string;
  photo: string;
  referral_code: string;
};

export type SearchedUserType = {
  id: string;
  nickname: string;
  username: string;
  profile_photo?: string | null;
  wallpaper: string;
  category?: UserCategory;
};

export type SearchUsersResponse = BaseApiResponse<{
  users: SearchedUserType[];
}>;

export interface UserReferred {
  user_id: string;
  username: string;
  nickname: string;
  profile_photo: string;
  register_date: number;
  is_online: boolean;
}

export interface ApiResponseReferredUsers {
  pages: ReferredUsersResponse[];
  pageParams: number[];
}

export interface ReferredUsersResponse {
  success: boolean;
  data: UserReferred[];
}

export type UserPublicProfile = User & {
  total_earned: number;
  is_following: boolean;
  total_posts: number;
  total_likes: number;
  is_blocked?: boolean;
  blocked_by?: boolean;
};

export type GetPublicProfileResponse = {
  data: UserPublicProfile;
  success: boolean;
  is_blocked?: boolean;
  blocked_by?: boolean;
};

export type FollowerUser = BaseEntity & {
  user_id: string;
  username: string;
  follow_id: string;
  following_status: 'ACTIVE' | 'DEACTIVE';
  following_user: string;
  profile_photo: null | string;
};

export type FollowingUser = BaseEntity & {
  user_id: string;
  following_username: string;
  follow_id: string;
  following_status: 'ACTIVE' | 'DEACTIVE';
  following_user: string;
  following_profile_photo: null | string;
};

export type GetFollowingsResponse = BaseApiResponse<{
  followings: FollowingUser[];
  last_key: string;
}>;

export type GetFollowersResponse = BaseApiResponse<{
  followers: FollowerUser[];
  last_key: string;
}>;

export type GetQRResponse = BaseApiResponse<{
  link: string;
}>;

export type UserIntensityData = 'EASY' | 'MIDDLE' | 'PRO' | 'WITHOUT';
