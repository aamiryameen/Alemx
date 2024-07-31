import React from 'react';
import { View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Button from 'components/button';
import { sendOTP } from 'services/otp';
import useToggle from 'hooks/useToggle';
import Title from 'components/typography/title';
import IconButton from 'components/icon-button';
import TextInput from 'components/form/text-input';
import KeyboardAvoid from 'components/keyboard-avoid';
import StyledFastImage from 'components/styled/fast-image';
import { changePasswordSchema } from 'lib/validations/change-password';
import type { ChangePasswordStackScreenProps } from 'types/navigation';
import type { ChangePasswordFormData } from 'types/form/change-password';
import EyeIcon from 'assets/svgs/eye.svg';
import LockIcon from 'assets/svgs/lock.svg';
import { showErrorToast } from 'lib/utils/toast';


function ChangePasswordScreen({ navigation }: ChangePasswordStackScreenProps<'Password'>) {
  const user = useUser(state => state.user); 
  const [newSecureText, toggleNewSecureText] = useToggle(true);
  const [confirmSecureText, toggleConfirmSecureText] = useToggle(true);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  async function handleContinue(data: ChangePasswordFormData) {
    try {
      await sendOTP({
        identity: user?.email!,
        purpose: 'CHANGE_PASSWORD',
        user_id: user?.id!,
      });

      navigation.navigate('OTP', {
        email: user?.email!,
        new_password: data.new_password,
      });
    } catch (error) {
      // @ts-ignore
      const errorMessage = error?.response?.data?.error;
      
      showErrorToast(errorMessage);
    }
  }

  return (
    <SafeAreaView className='flex-1'>
      <KeyboardAvoid>
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('assets/images/logo.png')}
          />
        </View>
        <Title className='text-center mt-8 mb-20'>
          Change your password
        </Title>
        <View className='mx-5'>
          <TextInput
            name='new_password'
            control={control}
            startIcon={<LockIcon />}
            endIcon={
              <IconButton className='w-10 pr-2' onPress={toggleNewSecureText}>
                <EyeIcon />
              </IconButton>
            }
            error={errors.new_password}
            placeholder='New password'
            secureTextEntry={newSecureText}
          />
          <TextInput
            name='password_confirm'
            control={control}
            startIcon={<LockIcon />}
            endIcon={
              <IconButton className='w-10 pr-2' onPress={toggleConfirmSecureText}>
                <EyeIcon />
              </IconButton>
            }
            error={errors.password_confirm}
            placeholder='Confirm password'
            secureTextEntry={confirmSecureText}
          />
          <Button
            disabled={!isValid}
            onPress={handleSubmit(handleContinue)}
          >
            Continue
          </Button>
        </View>
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default ChangePasswordScreen;
