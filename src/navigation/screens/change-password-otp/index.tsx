import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { MyProfileStackScreenProps, MyProfileStackParamList } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';
import { useVerifyResetPassword, useGetForgotPasswordOTP } from 'services/user/use-change-password';

type ChangePasswordOTPRouteProp = RouteProp<
  MyProfileStackParamList,
  'ChangePasswordOTP'
>

const ChangePasswordOTPScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'ChangePasswordOTP'>['navigation']>();
  const route = useRoute<ChangePasswordOTPRouteProp>();
  const { user_id, identity, current_password } = route.params;
  
  const [otp, setOtp] = useState(['', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [hasResentCode, setHasResentCode] = useState(false);
  const inputRefs = useRef<TextInput[]>([]);
  
  // API hooks
  const verifyResetPasswordMutation = useVerifyResetPassword();
  const getForgotPasswordOTPMutation = useGetForgotPasswordOTP();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleOtpChange = useCallback((value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
  }, [otp]);

  const handleKeyPress = useCallback((key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }, [otp]);

  const handleVerify = useCallback(async (otpCode?: string) => {
    const code = otpCode || otp.join('');
    if (code.length !== 4) {
      Alert.alert('Error', 'Please enter the complete 4-digit code');
      return;
    }

    setIsLoading(true);
    
    try {
      // Step 3: Verify reset password with OTP
      // const verifyResult = await verifyResetPasswordMutation.mutateAsync({
      //   user_id: user_id,
      //   otp_code: code
      // });

      // if (!verifyResult.success || !verifyResult.data?.reset_token) {
      //   Alert.alert('Error', 'Invalid OTP code. Please try again.');
      //   return;
      // }

      // Navigate to new password screen with current password and OTP
      navigation.navigate('ChangePasswordNew', {
        current_password: current_password,
        otp_code: code
      });

    } catch (error: any) {
      console.error('Error verifying OTP:', error);
      Alert.alert('Error', error.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [otp, user_id, verifyResetPasswordMutation, navigation, current_password]);

  const handleResendCode = useCallback(async () => {
    try {
      // Resend OTP
      const otpResult = await getForgotPasswordOTPMutation.mutateAsync({
        purpose: 'VERIFY_IDENTITY',
        user_id: user_id,
        contact_type: 'email',
        identity: identity
      });
     
      if (otpResult.status === 'success') {
        // Mark that we've resent the code to show updated message
        setHasResentCode(true);
        Alert.alert('Success', 'OTP code has been resent to your email');
      } else {
        Alert.alert('Error', 'Failed to resend OTP. Please try again.');
      }
    } catch (error: any) {
      console.error('Error resending OTP:', error);
      Alert.alert('Error', 'Failed to resend OTP. Please try again.');
    }
  }, [user_id, identity, getForgotPasswordOTPMutation]);

  // Auto-verify when all 4 digits are entered
  useEffect(() => {
    const otpCode = otp.join('');
    if (otpCode.length === 4 && !isLoading) {
      handleVerify(otpCode);
    }
  }, [otp, isLoading, handleVerify]);

  const isVerifyDisabled = otp.join('').length !== 4;

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}
      
      <ScreenHeader
        title="OTP Verification"
        customHandle={handleBack}
        textContainerStyles="ml-20"
        textStyles="text-lg font-bold"
      />

      <View className="flex-1 px-6">
        {/* Instruction Text */}
        <View className="mt-8 mb-8">
          <Text className="font-inter text-base font-normal text-gray-300 text-center">
            Enter the 4-digit code we sent to {identity}
          </Text>
        </View>

        {/* OTP Input Fields */}
        <View className="flex-row justify-center space-x-4 mb-8">
          {otp.map((digit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                if (ref) inputRefs.current[index] = ref;
              }}
              value={digit}
              onChangeText={(value) => handleOtpChange(value, index)}
              onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
              keyboardType="numeric"
              maxLength={1}
              className="w-16 h-16 bg-dark-blue-2 border border-gray-600 rounded-lg text-center text-white text-xl font-semibold"
              style={{
                backgroundColor: '#2A2B3A',
                borderColor: digit ?   '#3A3C4A' : '#2968c2',
                borderWidth: 1,
                borderRadius: 12,
                width: 64,
                height: 64,
                textAlign: 'center',
                color: '#FFFFFF',
                fontSize: 20,
                fontFamily: 'Inter-SemiBold',
              }}
            />
          ))}
        </View>

        {/* Resend Code Link */}
        <TouchableOpacity onPress={handleResendCode} className="mb-8">
          <Text className="font-inter text-sm leading-6 font-normal text-white text-center">
            {hasResentCode 
              ? "Still didn't receive the code? Try checking your spam folder. "
              : "Didn't receive the code? "
            }
            <Text className="text-red font-medium">Send again</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ChangePasswordOTPScreen;
