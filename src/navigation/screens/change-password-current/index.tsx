import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import CustomTextInput from 'components/CustomTextInput';
import IconButton from 'components/icon-button';
import LoadingModal from 'components/modals/loading';
import { useCheckResetPassword, useGetForgotPasswordOTP, useVerifyCurrentPassword } from 'services/user/use-change-password';
import useUser from 'store/user';

// Icons
import EyeIcon from 'assets/svgs/eye.svg';
import LockIcon from 'assets/svgs/lock.svg';

const ChangePasswordCurrentScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'ChangePasswordCurrent'>['navigation']>();
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Get current user data
  const user = useUser(state => state.user);
  
  // API hooks
  const checkResetPasswordMutation = useCheckResetPassword();
  const verifyCurrentPasswordMutation = useVerifyCurrentPassword();
  const getForgotPasswordOTPMutation = useGetForgotPasswordOTP();

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleContinue = useCallback(async () => {
    if (!password.trim()) {
      Alert.alert('Error', 'Please enter your current password');
      return;
    }

    setIsLoading(true);
    
    try {
      // Step 1: Verify current password
      const verifyResult = await verifyCurrentPasswordMutation.mutateAsync(password);
      console.log(">>>>>+++????verifyResultPassword", verifyResult);
      if (!verifyResult.success) {
        Alert.alert('Error', 'Incorrect password. Please try again.');
        return;
      }


   

      // Step 2: Get OTP for forgot password
      const otpResult = await getForgotPasswordOTPMutation.mutateAsync({
        purpose: 'VERIFY_IDENTITY',
        user_id: user?.user_id!,
        contact_type: 'email',
        identity: user?.email!
      });
      if (otpResult.status === 'success') {
        navigation.navigate('ChangePasswordOTP', {
          user_id: user?.user_id!,
          identity: user?.email!,
          current_password: password
        });
        
      }else {
        Alert.alert('Error', 'Failed to send OTP. Please try again.');
        return;
      }

      // Navigate to OTP screen with user data
     

    } catch (error: any) {
      console.error('Error verifying current password:', error);
      Alert.alert('Error', error.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [password, verifyCurrentPasswordMutation, navigation]);

  const isContinueDisabled = !password.trim();

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}
      
      <ScreenHeader
        title="Change Password"
        customHandle={handleBack}
        textContainerStyles="ml-20"
        textStyles="text-lg font-bold"
      />

      <View className="flex-1 px-6">
        {/* Instruction Text */}
        <View className="mt-8 mb-8">
          <Text className="font-inter text-base font-normal text-gray-300 text-center">
            Enter your current password to continue
          </Text>
        </View>

        {/* Password Input */}
        <View className="mb-8 border focus:border-blue-500 rounded-lg">
          <CustomTextInput
            value={password}
            onChangeText={setPassword}
           
            placeholder="Enter your password"
            secureTextEntry={!isPasswordVisible}
            leftIcon={<LockIcon width={20} height={20} color="#717171" />}
            rightIcon={
              <IconButton onPress={() => setIsPasswordVisible(!isPasswordVisible)}>
                <EyeIcon width={20} height={20} color="#717171" />
              </IconButton>
            }
          />
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          className={`rounded-lg h-14 justify-center items-center ${
            isContinueDisabled 
              ? 'bg-gray-600' 
              : 'bg-red'
          }`}
          onPress={handleContinue}
          disabled={isContinueDisabled}
          activeOpacity={0.8}
        >
          <Text className={`font-inter text-base font-semibold ${
            isContinueDisabled ? 'text-gray-400' : 'text-white'
          }`}>
            Continue
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default ChangePasswordCurrentScreen;
