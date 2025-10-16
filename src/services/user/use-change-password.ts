import { useMutation } from '@tanstack/react-query'
import { 
  changePassword,
  getOTP,
  OTPRequestParams,
  verifyOTP,
  VerifyOTPRequestParams,
  type ChangePasswordRequest,
} from './change-password';
import { checkResetPassword } from '.';

// Hook to get OTP for forgot password
export const useGetOTP = () => {
  return useMutation({
    mutationFn: (request: OTPRequestParams) => getOTP(request),
    onError: (error) => {
      console.error('Failed to get forgot password OTP:', error)
    }
  });
}

export const useVerifyOTP = () => {
  return useMutation({
    mutationFn: (request: VerifyOTPRequestParams) => verifyOTP(request),
    onError: (error) => {
      console.error('Failed to verify OTP:', error)
    }
  });
}

// Hook to change password with current password, new password, and OTP
export const useChangePassword = () => {
  return useMutation({
    mutationFn: (request: ChangePasswordRequest) => changePassword(request),
    onError: (error) => {
      console.error('Failed to change password:', error)
    }
  })
}
