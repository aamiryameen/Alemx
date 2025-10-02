import client from 'lib/utils/client'

export interface CheckResetPasswordRequest {
  identity: string // email
}

export interface CheckResetPasswordResponse {
  success: boolean
  message: string
  data?: {
    user_id: string
    otp: {
      created: number
      otp_channel: string
      otp_code: string
      pk: string
      purpose: string
      sent_to: string
      sk: string
      ttl: number
    }
  }
}
export interface VerifyCurrentPasswordResponse {
    success: boolean
    message: string
    data?: any
  }
  

export interface OTPRequestParams {
  purpose:'VERIFY_IDENTITY'| 'RESET_PASSWORD'| 'CHANGE_PASSWORD'| 'CHANGE_IDENTITY_OLD' | 'CHANGE_IDENTITY_NEW';
  user_id?: string
  contact_type?: 'email'
  identity?: string
}

export interface OTPResponse {
  status: string
}
// Step 2: Get OTP for forgot password
export const getOTP = async (request: OTPRequestParams): Promise<OTPResponse> => {
  try {
    const response = await client.post('/otp/', request);
    return response.data;
  } catch (error: any) {
    console.error('Error getting change password OTP:', error);
    throw new Error(error.response?.data?.message || 'Failed to get OTP');
  }
}

// New API endpoint for change password
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  otp_code: string;
}

export interface ChangePasswordResponse {
  success: boolean;
}

export const changePassword = async (data: ChangePasswordRequest): Promise<ChangePasswordResponse> => {
  try {

const objBody = {
    current_password: data.current_password,
    new_password: data.new_password,
    otp_code: data.otp_code
}
    const response = await client.post('/user/change-password', objBody);
    return response.data;
  } catch (error: any) {
    console.error('Error changing password:', error);
    throw new Error(error.response?.data?.message || 'Failed to change password');
  }
}
