export type OTPRequestParams = {
  purpose: 'VERIFY_IDENTITY';
  user_id: string;
  identity: string;
};
