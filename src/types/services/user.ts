import type { User } from 'types/base/User';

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
  otp_code: string;
};
