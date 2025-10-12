

import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import messaging from '@react-native-firebase/messaging';
import ScreenHeader from 'components/screen-header';
import LoadingModal from 'components/modals/loading';
import useUser from 'store/user';
import useToggle from 'hooks/useToggle';
import { clearGoogleCredentials } from 'lib/utils/google-auth';
import { clearUserCredentials } from 'lib/utils/user';
import { wait } from 'lib/utils/wait';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { deleteAccount } from 'services/user';
import { mirrorflyLogout, logoutClearVariables } from 'services/mirrorfly';
import TickIcon from 'assets/svgs/TickMark.svg';

const DeleteAccount: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'DeleteAccount'>['navigation']>();
  const setUser = useUser(state => state.setUser);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [showAssetsScreen, setShowAssetsScreen] = useState(false);
  const [isWaiverChecked, setIsWaiverChecked] = useState(false);
  const [isPending, toggleIsPending] = useToggle(false);

  // Static assets data - replace with API data later
  const userAssets = [
    {
      id: 1,
      symbol: 'BTC',
      name: 'Bitcoin',
      amount: '0.02566',
      usdValue: '3067.23',
      icon: '🟠' // Replace with actual icon component
    },
    {
      id: 2,
      symbol: 'USDT',
      name: 'Tether',
      amount: '206.32',
      usdValue: '206.33',
      icon: '🟢' // Replace with actual icon component
    },
  ];

  const handleBack = useCallback(() => {
    if (showAssetsScreen) {
      setShowAssetsScreen(false);
    } else {
      navigation.goBack();
    }
  }, [navigation, showAssetsScreen]);

  const handleDeleteAccount = useCallback(() => {
    setShowAssetsScreen(true);
  }, []);

  const handleWaiverToggle = useCallback(() => {
    setIsWaiverChecked(!isWaiverChecked);
  }, [isWaiverChecked]);

  const handleFinalDelete = useCallback(() => {
    if (isWaiverChecked) {
      setShowConfirmationModal(true);
    }
  }, [isWaiverChecked]);

  const handleCancel = useCallback(() => {
    setShowConfirmationModal(false);
  }, []);

  const handleConfirm = useCallback(async () => {
    toggleIsPending();
    setShowConfirmationModal(false);
    
    try {
      // Call delete account API
      await deleteAccount();
      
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
      
      // Show success message
      showSuccessToast('Account deleted successfully');
      
      // Navigate to AccountRemoved screen
      navigation.navigate('AccountRemoved');
    } catch (error) {
      console.error('Delete account error:', error);
      showErrorToast('Failed to delete account. Please try again.');
    } finally {
      toggleIsPending();
    }
  }, [navigation, setUser, toggleIsPending]);

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      {isPending && <LoadingModal />}
      
      <ScreenHeader 
        title="Delete account" 
        customHandle={handleBack} 
        textContainerStyles="ml-20" 
        textStyles="text-lg font-bold" 
      />
      
      {!showAssetsScreen ? (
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
            <TouchableOpacity 
              onPress={handleDeleteAccount} 
              className="bg-orange-500 rounded-2xl py-4 px-6"
            >
              <Text className="text-white text-lg font-semibold text-center">
                Yes, continue
              </Text>
            </TouchableOpacity>
          </View>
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
            <TouchableOpacity 
              onPress={handleFinalDelete} 
              activeOpacity={0.9}
              className={`rounded-xl py-4 ${
                isWaiverChecked ? 'bg-[#E56B1A]' : 'bg-[#FFFFFF0D]'
              }`}
              disabled={!isWaiverChecked}
            >
              <Text className="text-white text-lg font-semibold text-center">
                Delete account
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      
      {/* Confirmation Modal */}
      <Modal 
        visible={showConfirmationModal} 
        transparent={true} 
        animationType="fade" 
        onRequestClose={handleCancel}
      >
        <View className="flex-1 bg-black/50 justify-center items-center">
          <View className="bg-gray-800 rounded-lg overflow-hidden" style={{ width: 290, height: 150 }}>
            <View className="flex-1 justify-between">
              <Text className="text-white text-lg font-[17px] line-height-[24px] text-center mt-3 mb-1 px-4">
                This action cannot be undone, are you sure?
              </Text>
              
              {/* Divider */}
              <View className="flex-row items-center justify-center mb-2 px-4">
                <View className="flex-1 h-px bg-gray-700" />
              </View>
              
              {/* Action Buttons */}
              <View className="flex-row px-4 pb-2">
                <TouchableOpacity onPress={handleCancel} className="flex-1 py-1">
                  <Text className="text-white text-center font-bold text-[20px]">
                    Cancel
                  </Text>
                </TouchableOpacity>
                <View className="w-px bg-gray-600" />
                <TouchableOpacity onPress={handleConfirm} className="flex-1 py-1">
                  <Text className="text-orange-500 text-center font-bold text-[20px]">
                    Confirm
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default DeleteAccount;
