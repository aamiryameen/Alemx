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
  

export interface ForgotPasswordOTPRequest {
  purpose: 'VERIFY_IDENTITY'
  user_id: string
  contact_type: 'email'
  identity: string
}

export interface ForgotPasswordOTPResponse {
  success: boolean
  message: string
  data?: any
}

export interface VerifyResetPasswordRequest {
  user_id: string
  otp_code: string
}

export interface VerifyResetPasswordResponse {
  success: boolean
  message: string
  data?: {
    reset_token: string
  }
}

export interface ResetPasswordRequest {
  user_id: string
  reset_token: string
  new_password: string
}

export interface ResetPasswordResponse {
  success: boolean
  message: string
  data?: any
}

export const verifyCurrentPassword = async (password: string): Promise<VerifyCurrentPasswordResponse> => {
  try {
    console.log(">>>>++++++verifyCurrentPassword-called", {"current_password": password });
    const response = await client.post('/user/verify-change-password', {"current_password": password });
    return response.data;
  } catch (error: any) {
    console.error('Error verifying current password:', error);
    throw new Error(error.response?.data?.message || 'Failed to verify current password');
  }
}


// Step 1: Check if user exists and get user ID
export const checkResetPassword = async (identity: string): Promise<CheckResetPasswordResponse> => {
  try {
    console.log(">>>>++++++checkResetPassword-called", { identity });
    const response = await client.post('/user/check-reset-password', { identity });
    console.log(">>>>++++++checkResetPassword-response", response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error checking reset password:', error);
    throw new Error(error.response?.data?.message || 'Failed to check reset password');
  }
}

// Step 2: Get OTP for forgot password
export const getForgotPasswordOTP = async (request: ForgotPasswordOTPRequest): Promise<ForgotPasswordOTPResponse> => {
  try {
    console.log(">>>>++++++getForgotPasswordOTP-called", request);
    const response = await client.post('/otp/forgot-password', request);
    console.log(">>>>++++++getForgotPasswordOTP-response", response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error getting forgot password OTP:', error);
    throw new Error(error.response?.data?.message || 'Failed to get OTP');
  }
}

// Step 3: Verify reset password with OTP
export const verifyResetPassword = async (request: VerifyResetPasswordRequest): Promise<VerifyResetPasswordResponse> => {
  try {
    console.log(">>>>++++++verifyResetPassword-called", request);
    const response = await client.post('/user/verify-reset-password', request);
    console.log(">>>>++++++verifyResetPassword-response", response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error verifying reset password:', error);
    throw new Error(error.response?.data?.message || 'Failed to verify reset password');
  }
}

// Step 4: Reset password with token
export const resetPassword = async (request: ResetPasswordRequest): Promise<ResetPasswordResponse> => {
  try {
    console.log(">>>>++++++resetPassword-called", { ...request, new_password: '[HIDDEN]' });
    const response = await client.post('/user/reset-password', request);
    console.log(">>>>++++++resetPassword-response", response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error resetting password:', error);
    throw new Error(error.response?.data?.message || 'Failed to reset password');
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
    // agar data.current_password exist karta hai
console.log("current_password:<><><><>", data.current_password);
console.log("new_password:<<<<<<>>>>>>>>", data.new_password);
console.log("otp_code:<<<<<<>>>>>>>>", data.otp_code);
const objBody = {
    current_password: data.current_password,
    new_password: data.new_password,
    otp_code: data.otp_code
}
console.log("objBody:<<<<<<>>>>>>>>", objBody);
    // console.log(">>>>++++++changePassword-called", { ...data, current_password: '[HIDDEN]', new_password: '[HIDDEN]' });
    const response = await client.post('/user/change-password', objBody);
    console.log(">>>>++++++changePassword-response", response.data);
    return response.data;
  } catch (error: any) {
    console.error('Error changing password:', error);
    throw new Error(error.response?.data?.message || 'Failed to change password');
  }
}
