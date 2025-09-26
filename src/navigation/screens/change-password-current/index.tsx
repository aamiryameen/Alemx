import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';

import ScreenHeader from 'components/screen-header';
import CustomTextInput from 'components/CustomTextInput';
import IconButton from 'components/icon-button';
import LoadingModal from 'components/modals/loading';

// Icons
import EyeIcon from 'assets/svgs/eye.svg';
import LockIcon from 'assets/svgs/lock.svg';

const ChangePasswordCurrentScreen: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'ChangePasswordCurrent'>['navigation']>();
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleContinue = useCallback(async () => {
    if (!password.trim()) {
      return;
    }

    setIsLoading(true);
    
    // Simulate API call to verify current password
    setTimeout(() => {
      setIsLoading(false);
      navigation.navigate('ChangePasswordOTP' as never);
    }, 1000);
  }, [password, navigation]);

  const isContinueDisabled = !password.trim();

  return (
    <SafeAreaView className="flex-1 bg-dark-blue" edges={['bottom', 'left', 'right']}>
      {isLoading && <LoadingModal />}
      
      <ScreenHeader
        title="Change password"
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
        <View className="mb-8">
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
              : 'bg-red-500'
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
