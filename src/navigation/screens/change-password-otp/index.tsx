import React, { useState, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';

const ChangePasswordOTPScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'ChangePasswordOTP'>['navigation']>();
  const [otp, setOtp] = useState(['', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<TextInput[]>([]);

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

  const handleVerify = useCallback(async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 4) {
      return;
    }

    setIsLoading(true);
    
    // Simulate API call to verify OTP
    setTimeout(() => {
      setIsLoading(false);
      navigation.navigate('ChangePasswordNew' as never);
    }, 1000);
  }, [otp, navigation]);

  const handleResendCode = useCallback(() => {
    // Implement resend OTP logic
    console.log('Resending OTP...');
  }, []);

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
            Enter the 4-digit code we sent to user@gmail.com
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
                borderColor: digit ? '#FF6B35' : '#3A3C4A',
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
          <Text className="font-inter text-sm font-normal text-red-500 text-center">
            Didn't receive the code? Send again
          </Text>
        </TouchableOpacity>

        {/* Verify Button */}
        <TouchableOpacity
          className={`rounded-lg h-14 justify-center items-center ${
            isVerifyDisabled 
              ? 'bg-gray-600' 
              : 'bg-red-500'
          }`}
          onPress={handleVerify}
          disabled={isVerifyDisabled}
          activeOpacity={0.8}
        >
          <Text className={`font-inter text-base font-semibold ${
            isVerifyDisabled ? 'text-gray-400' : 'text-white'
          }`}>
            Verify
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ChangePasswordOTPScreen;
