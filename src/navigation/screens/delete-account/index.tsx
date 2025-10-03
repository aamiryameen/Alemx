import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';

const DeleteAccount: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'DeleteAccount'>['navigation']>();
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleDeleteAccount = () => {
    setShowConfirmationModal(true);
  };

  const handleCancel = () => {
    setShowConfirmationModal(false);
  };

  const handleConfirm = () => {
    setShowConfirmationModal(false);
    // Navigate to AccountRemoved screen
    navigation.navigate('AccountRemoved');
  };

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      <ScreenHeader
        title="Delete account"
        customHandle={handleBack}
        textContainerStyles="ml-20"
        textStyles="text-lg font-bold"
      />

      <View className="flex-1 px-5 pt-8">
        <Text className="text-white text-2xl font-[22px] text-center mb-6">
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
              Delete account
            </Text>
          </TouchableOpacity>
        </View>
      </View>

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
                <TouchableOpacity
                  onPress={handleCancel}
                  className="flex-1 py-1"
                >
                  <Text className="text-white text-center font-bold text-[20px]">
                    Cancel
                  </Text>
                </TouchableOpacity>
                
                <View className="w-px bg-gray-600" />
                
                <TouchableOpacity
                  onPress={handleConfirm}
                  className="flex-1 py-1"
                >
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
