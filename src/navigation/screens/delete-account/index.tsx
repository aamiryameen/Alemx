

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';
import Button from 'components/button';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import TickIcon from 'assets/svgs/TickMark.svg';
import useUser from 'store/user';
import { useGetUnifiedBalance } from 'services/user/get-financial-data';
import { useGetOTP, useVerifyOTP } from 'services/user/use-change-password';

// Asset type
interface UserAsset {
  id: number;
  symbol: string;
  amount: string;
  usdValue: string;
  icon: string;
}


const DeleteAccount: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'DeleteAccount'>['navigation']>();
  const user = useUser(state => state.user);
  const { data: unifiedBalanceData, isLoading: isUnifiedBalanceLoading, refetch: refetchUnifiedBalance } = useGetUnifiedBalance(false);
  const getOTPMutation = useGetOTP();
  const verifyOTPMutation = useVerifyOTP();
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

  // API function to fetch unified balance
  const fetchUnifiedBalance = useCallback(async () => {
    try {
      await refetchUnifiedBalance();
      console.log("unifiedBalanceData>>>>>>>>>><><>",unifiedBalanceData)
      if (!isUnifiedBalanceLoading && unifiedBalanceData && unifiedBalanceData.balancesByAsset) {
        // Map API response to our asset format
        const mappedAssets = Object.entries(unifiedBalanceData.balancesByAsset).map(([key, asset], index) => ({
          id: index + 1,
          symbol: asset.assetSymbol,
          amount: parseFloat(asset.balance).toFixed(2),
          usdValue: parseFloat(asset.balanceUsd).toFixed(2),
          icon: asset.assetSymbol === 'BTC' ? 'B' : asset.assetSymbol === 'USDT' ? 'T' : '?'
        }));
        
        setUserAssets(mappedAssets);
      }
    } catch (error) {
      console.error('Error fetching unified balance:', error);
      showErrorToast('Failed to fetch balance data');
    }
  }, [unifiedBalanceData, isUnifiedBalanceLoading, refetchUnifiedBalance]);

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
    try {
      await fetchUnifiedBalance();
      const response = await getOTPMutation.mutateAsync({
        identity: user?.email!,
      });
      if(response.success){
        setShowAssetsScreen(true);
      }else{
        showErrorToast('Failed to delete account');
      }
    } catch (error: any) {
      console.error('Error deleting account:', error);
      showErrorToast(`Failed to delete account ${error.message}`);
    }
  }, [getOTPMutation, user?.email, fetchUnifiedBalance]);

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
    try {
      const response = await verifyOTPMutation.mutateAsync({
        otp_code: code,
        user_id: user?.user_id!,
      });
      if(response.success){
        showSuccessToast('OTP verified successfully');
        navigation.navigate('AccountRemoved');
      }else{
        showErrorToast('Failed to verify OTP');
      }
    } catch (error: any) {
      console.error('Error navigating to AccountRemoved:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    }
  }, [otp, navigation]);

  const handleResendCode = useCallback(async () => {
    try {
      // TODO: Implement resend OTP API call
      const response = await getOTPMutation.mutateAsync({
        identity: user?.email!,
      });
      if(response.success){
        setHasResentCode(true);
        Alert.alert('Success', 'OTP code has been resent to your email');
      }else{
        showErrorToast('Failed to resend OTP');
      }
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
    <SafeAreaView className="flex-1 bg-[#191B2A]" edges={['bottom', 'left', 'right']}>
      {(isOTPLoading || isUnifiedBalanceLoading) && <LoadingModal />}
      
      <ScreenHeader 
        title={showOTPScreen ? "Delete confirmation" : "Delete account"} 
        customHandle={handleBack} 
        textContainerStyles="ml-20" 
        textStyles="text-lg font-bold text-gray-300" 
      />
      
      {!showAssetsScreen && !showOTPScreen ? (
        // Initial delete confirmation screen
        <View className="flex-1 px-5 pt-8">
          <Text className="text-gray-300 text-2xl font-[20px] text-left mb-6">
            Are you sure you want to delete your account?
          </Text>
          
          <Text className="text-gray-400  leading-6 mb-4 font-[16px]">
            Once you delete your account, it cannot be undone. All your data will be permanently erased from this app includes your profile information, preferences, saved content, and any activity history.
          </Text>
          
          <Text className="text-gray-400 font-[16px] leading-6 mb-8">
            We're sad to see you go, but we understand that sometimes it's necessary. Please take a moment to consider the consequences before proceeding.
          </Text>
          
          <View className="flex-1 justify-end pb-8">
            <Button 
              onPress={handleDeleteAccount} 
              variant="primary"
              size="medium"
              className="rounded-xl bg-orange-600"
            >
              Yes, continue
            </Button>
          </View>
        </View>
      ) : showOTPScreen ? (
        // OTP Verification Screen
        <View className="flex-1 px-6">
          {/* Instruction Text */}
          <View className="mt-8 mb-8 px-6">
            <Text className="font-inter text-base font-normal text-gray-400 text-center">
              Enter the 4-digit code we sent to {user?.email || 'your email'}
            </Text>
          </View>

          {/* OTP Input Fields */}
          <View className="flex-row justify-center space-x-4 mb-8 gap-2">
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
                  borderRadius: 20,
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
            <Text className="font-inter font-[16px] leading-6 text-gray-300 text-center">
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
            {userAssets.length > 0 ? (
              userAssets.map((asset) => (
                <View 
                  key={asset.id} 
                  className="bg-gray-800 rounded-2xl px-4 py-4 flex-row items-center justify-between mb-3 w-full"
                >
                  <View className="flex-row items-center">
                    <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
                      asset.symbol === 'BTC' ? 'bg-orange-500' : 
                      asset.symbol === 'USDT' ? 'bg-teal-500' : 
                      'bg-blue-500'
                    }`}>
                      <Text className="text-white text-lg font-bold">{asset.icon}</Text>
                    </View>
                    <View>
                      <Text className="text-white text-base font-medium">
                        {asset.amount} {asset.symbol}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-white text-base font-medium">
                    ~${asset.usdValue.replace('.', ',')}
                  </Text>
                </View>
              ))
            ) : (
              <View className="flex-1 items-center justify-center py-20">
                <Text className="text-gray-400 text-lg font-medium">
                  No assets found
                </Text>
                <Text className="text-gray-500 text-sm mt-2 text-center">
                  You don't have any assets in your account
                </Text>
              </View>
            )}
          </ScrollView>
          
          {/* Fixed bottom section with checkbox + button */}
          <View className="bg-[#191B2A] px-0 py-4 border-gray-700">
            {/* Waiver Checkbox */}
            <View className="flex-row items-start mb-4">
              <TouchableOpacity 
                onPress={handleWaiverToggle} 
                activeOpacity={0.8}
                className={`w-5 h-5 rounded-[6px] mr-3 mt-1 items-center justify-center border ${
                  isWaiverChecked ? 'bg-[#E63855] border-red-500' : 'border-gray-400'
                }`}
              >
                {isWaiverChecked && (
                  <TickIcon width={12} height={12} />
                )}
              </TouchableOpacity>
              <Text className="text-gray-300 flex-1 leading-5 font-[13px] ">
                I waive all rights to any remaining funds and release Binance from any claims, now or in the future, arising from closing my account and any loss of balance.
              </Text>
            </View>
            
            {/* Delete Account Button */}
            <Button 
              onPress={handleFinalDelete} 
              variant={isWaiverChecked ? "primary" : "secondary"}
              size="medium"
              className={`rounded-xl ${isWaiverChecked ? 'bg-orange-600' : 'bg-gray-800'}`}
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
