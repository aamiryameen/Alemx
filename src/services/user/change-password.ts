import client from 'lib/utils/client'
import { UserConfig } from './config'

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
  identity: string
}


export interface OTPResponse {
  success: boolean
  data: OTPResponseData
}
export interface VerifyOTPRequestParams {
  otp_code: string;
  user_id: string;
}

export interface VerifyOTPResponse {
  success: boolean
  data: VerifyOTPResponseData
}

export interface VerifyOTPResponseData {
  reset_token: string
}


export interface OTPResponseData {
  user_id: string
  otp: Otp
}

export interface Otp {
  pk: string
  sk: string
  purpose: string
  otp_code: string
  otp_channel: string
  sent_to: string
  created: number
  ttl: number
}

// Step 2: Get OTP for forgot password
export const getOTP = async (request: OTPRequestParams): Promise<OTPResponse> => {
  try {
    const response = await client.post(`${UserConfig.checkResetPassword}`, request);
    return response.data;
  } catch (error: any) {
    console.error('Error getting change password OTP:', error);
    return error.response?.data?.message || 'Failed to get OTP';
  }
}
export const verifyOTP = async (requestParams: VerifyOTPRequestParams): Promise<VerifyOTPResponse> => {
  try {
    const response = await client.post(`${UserConfig.verifyResetPassword}`, requestParams);
    return response.data;
  } catch (error: any) {
    console.error('Error getting change password OTP:', error);
    return error.response?.data?.message || 'Failed to get OTP';
  }
}

// New API endpoint for change password
export interface ChangePasswordRequest {
  user_id: string;
  new_password: string;
  reset_token: string;
}

export interface ChangePasswordResponse {
  success: boolean;
}

export const changePassword = async (data: ChangePasswordRequest): Promise<ChangePasswordResponse> => {
  const response = await client.post('/user/reset-password', data);
  return response.data;
}
