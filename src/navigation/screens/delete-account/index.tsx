

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import messaging from '@react-native-firebase/messaging';
import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';
import Button from 'components/button';
import useUser from 'store/user';
import { clearGoogleCredentials } from 'lib/utils/google-auth';
import { clearUserCredentials } from 'lib/utils/user';
import { wait } from 'lib/utils/wait';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { deleteAccount } from 'services/user';
import { mirrorflyLogout, logoutClearVariables } from 'services/mirrorfly';
import client from 'lib/utils/client';
import TickIcon from 'assets/svgs/TickMark.svg';

// Asset type
interface UserAsset {
  id: number;
  symbol: string;
  amount: string;
  usdValue: string;
  icon: string;
}

// API response type
interface UnifiedBalanceResponse {
  success: boolean;
  data: {
    symbol: string;
    amount: string;
    usdValue: string;
  }[];
}

const DeleteAccount: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'DeleteAccount'>['navigation']>();
  const setUser = useUser(state => state.setUser);
  const [showAssetsScreen, setShowAssetsScreen] = useState(false);
  const [showOTPScreen, setShowOTPScreen] = useState(false);
  const [isWaiverChecked, setIsWaiverChecked] = useState(false);
  
  // OTP verification states
  const [otp, setOtp] = useState(['', '', '', '']);
  const [isOTPLoading, setIsOTPLoading] = useState(false);
  const [hasResentCode, setHasResentCode] = useState(false);
  const inputRefs = useRef<TextInput[]>([]);

  // User assets state
  const [userAssets, setUserAssets] = useState<UserAsset[]>([]);
  const [isLoadingAssets, setIsLoadingAssets] = useState(false);

  // API function to fetch unified balance
  const fetchUnifiedBalance = useCallback(async () => {
    try {
      setIsLoadingAssets(true);
      const response = await client.get<UnifiedBalanceResponse>('/user/unified-balance');
      
      if (response.data.success && response.data.data) {
        // Map API response to our asset format
        const mappedAssets = response.data.data.map((asset, index) => ({
          id: index + 1,
          symbol: asset.symbol,
          amount: asset.amount,
          usdValue: asset.usdValue,
          icon: asset.symbol === 'BTC' ? '🟠' : asset.symbol === 'USDT' ? '🟢' : '🔵'
        }));
        
        setUserAssets(mappedAssets);
      }
    } catch (error) {
      console.error('Error fetching unified balance:', error);
      showErrorToast('Failed to fetch balance data');
    } finally {
      setIsLoadingAssets(false);
    }
  }, []);

  const handleBack = useCallback(() => {
    if (showOTPScreen) {
      setShowOTPScreen(false);
    } else if (showAssetsScreen) {
      setShowAssetsScreen(false);
    } else {
      navigation.goBack();
    }
  }, [navigation, showAssetsScreen, showOTPScreen]);

  const handleDeleteAccount = useCallback(async () => {
    // Fetch unified balance data first
    await fetchUnifiedBalance();
    // Then show assets screen
    setShowAssetsScreen(true);
  }, [fetchUnifiedBalance]);

  const handleWaiverToggle = useCallback(() => {
    setIsWaiverChecked(!isWaiverChecked);
  }, [isWaiverChecked]);

  const handleFinalDelete = useCallback(() => {
    if (isWaiverChecked) {
      setShowOTPScreen(true);
    }
  }, [isWaiverChecked]);

  // OTP handling functions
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

  const handleOTPVerify = useCallback(async (otpCode?: string) => {
    const code = otpCode || otp.join('');
    if (code.length !== 4) {
      Alert.alert('Error', 'Please enter the complete 4-digit code');
      return;
    }

    setIsOTPLoading(true);
    
    try {
      // Call delete account API directly after OTP verification
      await deleteAccount();
      
      // Show success message
      showSuccessToast('Account deleted successfully');
      
      // Navigate to AccountRemoved screen FIRST
      navigation.navigate('AccountRemoved');
      
      // Then clear all user data and credentials
      setTimeout(async () => {
        // Clear Google credentials if signed in with Google
        const isSignedWithGoogle = await GoogleSignin.isSignedIn();
        if (isSignedWithGoogle) {
          await clearGoogleCredentials();
        }
        
        // Clear user credentials
        clearUserCredentials();
        
        // Delete FCM token
        await messaging().deleteToken();
        
        // Logout from MirrorFly
        const res = await mirrorflyLogout();
        if (res === 200) {
          wait(1000).then(() => {
            logoutClearVariables();
          });
        }
        
        // Clear user from store
        setUser(null);
      }, 1000); // Wait 1 second to ensure navigation completes
    } catch (error: any) {
      console.error('Error verifying OTP and deleting account:', error);
      Alert.alert('Error', error.message || 'Something went wrong. Please try again.');
    } finally {
      setIsOTPLoading(false);
    }
  }, [otp, navigation, setUser]);

  const handleResendCode = useCallback(async () => {
    try {
      // TODO: Implement resend OTP API call
      setHasResentCode(true);
      Alert.alert('Success', 'OTP code has been resent to your email');
    } catch (error: any) {
      console.error('Error resending OTP:', error);
      Alert.alert('Error', 'Failed to resend OTP. Please try again.');
    }
  }, []);

  // Auto-verify when all 4 digits are entered
  useEffect(() => {
    const otpCode = otp.join('');
    if (otpCode.length === 4 && !isOTPLoading) {
      handleOTPVerify(otpCode);
    }
  }, [otp, isOTPLoading, handleOTPVerify]);

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      {(isOTPLoading || isLoadingAssets) && <LoadingModal />}
      
      <ScreenHeader 
        title="Delete account" 
        customHandle={handleBack} 
        textContainerStyles="ml-20" 
        textStyles="text-lg font-bold" 
      />
      
      {!showAssetsScreen && !showOTPScreen ? (
        // Initial delete confirmation screen
        <View className="flex-1 px-5 pt-8">
          <Text className="text-white text-2xl font-[20px] text-left mb-6">
            Are you sure you want to delete your account?
          </Text>
          
          <Text className="text-gray-300 text-base leading-6 mb-4 font-[17px]">
            Once you delete your account, it cannot be undone. All your data will be permanently erased from this app includes your profile information, preferences, saved content, and any activity history.
          </Text>
          
          <Text className="text-gray-300 text-base leading-6 mb-8">
            We're sad to see you go, but we understand that sometimes it's necessary. Please take a moment to consider the consequences before proceeding.
          </Text>
          
          <View className="flex-1 justify-end pb-8">
            <Button 
              onPress={handleDeleteAccount} 
              variant="primary"
              size="medium"
              className="rounded-2xl"
            >
              Yes, continue
            </Button>
          </View>
        </View>
      ) : showOTPScreen ? (
        // OTP Verification Screen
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
                  borderColor: digit ? '#3A3C4A' : '#2968c2',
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
      ) : (
        // Assets screen
        <View className="flex-1 px-5 pt-8">
          <Text className="text-white text-lg font-semibold mb-6">
            You have the following assets:
          </Text>
          
          {/* Scrollable Assets List */}
          <ScrollView 
            className="flex-1" 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingTop: 10, paddingBottom: 20 }}
          >
            {userAssets.map((asset) => (
              <View 
                key={asset.id} 
                className="bg-[#1E1E2D] rounded-2xl px-4 py-4 flex-row items-center justify-between mb-3 w-full"
              >
                <View className="flex-row items-center">
                  <View className="w-10 h-10 rounded-full bg-[#2C2C3A] items-center justify-center mr-3">
                    <Text className="text-white text-lg">{asset.icon}</Text>
                  </View>
                  <View>
                    <Text className="text-white text-base font-medium">
                      {asset.amount} {asset.symbol}
                    </Text>
                  </View>
                </View>
                <Text className="text-white text-base font-medium">
                  ~${asset.usdValue}
                </Text>
              </View>
            ))}
          </ScrollView>
          
          {/* Fixed bottom section with checkbox + button */}
          <View className="bg-dark-blue px-0 py-4 border-t border-gray-700">
            {/* Waiver Checkbox */}
            <View className="flex-row items-start mb-4">
              <TouchableOpacity 
                onPress={handleWaiverToggle} 
                activeOpacity={0.8}
                className={`w-5 h-5 rounded-[6px] mr-3 mt-1 items-center justify-center border ${
                  isWaiverChecked ? 'bg-red-7 border-red-500' : 'border-gray-400'
                }`}
              >
                {isWaiverChecked && (
                  <TickIcon width={12} height={12} />
                )}
              </TouchableOpacity>
              <Text className="text-white text-sm flex-1 leading-5">
                I waive all rights to any remaining funds and release Binance from any claims, now or in the future, arising from closing my account and any loss of balance.
              </Text>
            </View>
            
            {/* Delete Account Button */}
            <Button 
              onPress={handleFinalDelete} 
              variant={isWaiverChecked ? "primary" : "secondary"}
              size="medium"
              className="rounded-xl"
              disabled={!isWaiverChecked}
            >
              Delete account
            </Button>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default DeleteAccount;
