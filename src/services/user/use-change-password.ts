import { useMutation } from '@tanstack/react-query'
import { 
  checkResetPassword, 
  getForgotPasswordOTP, 
  verifyResetPassword, 
  resetPassword,
  changePassword,
  type CheckResetPasswordRequest,
  type ForgotPasswordOTPRequest,
  type VerifyResetPasswordRequest,
  type ResetPasswordRequest,
  type ChangePasswordRequest,
  verifyCurrentPassword
} from './change-password'


export const useVerifyCurrentPassword = () => {
  return useMutation({
    mutationFn: (password: string) => verifyCurrentPassword(password),
    onError: (error) => {
      console.error('Failed to verify current password:', error)
    }
  })
}

// Hook to check if user exists for password reset
export const useCheckResetPassword = () => {
  return useMutation({
    mutationFn: (identity: string) => checkResetPassword(identity),
    onError: (error) => {
      console.error('Failed to check reset password:', error)
    }
  })
}

// Hook to get OTP for forgot password
export const useGetForgotPasswordOTP = () => {
  return useMutation({
    mutationFn: (request: ForgotPasswordOTPRequest) => getForgotPasswordOTP(request),
    onError: (error) => {
      console.error('Failed to get forgot password OTP:', error)
    }
  })
}

// Hook to verify reset password with OTP
export const useVerifyResetPassword = () => {
  return useMutation({
    mutationFn: (request: VerifyResetPasswordRequest) => verifyResetPassword(request),
    onError: (error) => {
      console.error('Failed to verify reset password:', error)
    }
  })
}

// Hook to reset password with token
export const useResetPassword = () => {
  return useMutation({
    mutationFn: (request: ResetPasswordRequest) => resetPassword(request),
    onError: (error) => {
      console.error('Failed to reset password:', error)
    }
  })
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
