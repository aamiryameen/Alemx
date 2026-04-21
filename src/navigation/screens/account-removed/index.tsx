import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import useUser from 'store/user';

const AccountRemoved: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'AccountRemoved'>['navigation']>();
  const setUser = useUser(state => state.setUser);

  const handleLogOut = () => {
    // Clear user from store first
    setUser(null);
    
    // Navigate to login screen by resetting to AuthStack
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'AuthStack'
          }
        ]
      })
    );
  };

  const handleRestoreAccount = () => {
    // Navigate back to settings or handle restore
    // For now, just go back to settings
    navigation.navigate('myProfileSettings');
  };

  return (
    <SafeAreaView className="flex-1 bg-[#191B2A]" edges={['bottom', 'left', 'right']}>
      <View className="flex-1 px-5 pt-16">
        <View className="flex-1 justify-center pt-20 px-4">
        <Text className="text-white text-3xl font-bold text-center mb-6">
          Account removed
        </Text>

        <Text className="text-white text-base leading-6 text-center mb-4">
          Your account deletion request has been successfully processed, and your account is now deactivated.
        </Text>

        <Text className="text-white text-base leading-6 text-center mb-12">
          You can restore your account within 180 days (until January 1, 2025). After this date, all your data will be permanently deleted.
        </Text>
        </View>
        <View className="flex-1 justify-end pb-8">
          <TouchableOpacity
            onPress={handleLogOut}
            className="bg-[#D6334E] rounded-2xl py-4 px-6 mb-4"
          >
            <Text className="text-white text-lg font-semibold text-center">
              Log Out
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleRestoreAccount}
            className="bg-gray-800 rounded-2xl py-4 px-6"
          >
            <Text className="text-white text-lg font-semibold text-center">
              Restore Account
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AccountRemoved;
