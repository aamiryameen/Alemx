export type RegisterRequestParams = {
  identity: string;
  password: string;
};

export type VerifyRequestParams = {
  user_id: string;
  email_otp_code: string;
};
