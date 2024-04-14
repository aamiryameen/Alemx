export type OTPRequestParams = {
  purpose: 'VERIFY_IDENTITY';
  user_id: string;
  contact_type: 'email' | 'phone';
  identity: string;
};
