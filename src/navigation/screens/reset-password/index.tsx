import React from 'react';
import { View } from 'react-native';
import { useForm } from 'react-hook-form';
import Toast from 'react-native-toast-message';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import { resetPassword } from 'services/user';
import Title from 'components/typography/title';
import IconButton from 'components/icon-button';
import { showErrorToast } from 'lib/utils/toast';
import TextInput from 'components/form/text-input';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import TextLink from 'components/typography/text-link';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import { ResetPasswordFormData } from 'types/form/reset-password';
import { resetPasswordSchema } from 'lib/validations/reset-password';
import type { AuthStackScreenProps } from 'types/navigation';
import EyeIcon from '../../../../assets/svgs/eye.svg';
import LockIcon from '../../../../assets/svgs/lock.svg';


function ResetPasswordScreen({ navigation, route }: AuthStackScreenProps<'ResetPassword'>) {
  const reset_token = route.params.reset_token;
  const user_id = route.params.user_id;

  const [secureText, toggleSecureText] = useToggle(false);
  const [secureTextTwo, toggleSecureTextTwo] = useToggle(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isValid, isSubmitting }
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  async function handleConfirm({ new_password, password_confirm }: ResetPasswordFormData) {

    if (new_password != password_confirm) {
      Toast.show({
        type: 'error',
        text1: 'Passwords does not match',
      });

      return;
    }

    try {
      const res = await resetPassword({
        new_password,
        reset_token,
        user_id,
      });

      if (res) {
        navigation.push('Login');
      }
    } catch {
      showErrorToast();
    }
  }

  return (
    <SafeAreaView className='flex-1'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid>
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('../../../../assets/images/logo.png')}
          />
        </View>
        <Title className='text-center mt-10 mb-3'>
          New Password
        </Title>
        <TextSecondary className='text-center mb-5'>
          Set your new password
        </TextSecondary>
        <View className='mx-5'>
          <TextInput
            control={control}
            name='new_password'
            startIcon={<LockIcon />}
            endIcon={
              <IconButton className='w-10 pr-2' onPress={toggleSecureText}>
                <EyeIcon />
              </IconButton>
            }
            error={errors.new_password}
            placeholder='Your new password'
            secureTextEntry={secureText}
          /> 
          <TextInput
            control={control}
            name='password_confirm'
            startIcon={<LockIcon />}
            endIcon={
              <IconButton className='w-10 pr-2' onPress={toggleSecureTextTwo}>
                <EyeIcon />
              </IconButton>
            }
            error={errors.password_confirm}
            placeholder='Confirm your new password'
            secureTextEntry={secureTextTwo}
          />
          <Button
            className='mt-3'
            disabled={!isValid}
            onPress={handleSubmit(handleConfirm)}
          >
            Confirm
          </Button>
        </View>
      </KeyboardAvoid>
      <View className='flex-grow-1 pb-10 pt-2 items-center'>
        <TextSecondary>
          Do you have a problem ?
        </TextSecondary>
        <TextLink>
          Send us a message
        </TextLink>
      </View>
    </SafeAreaView>
  );
}

export default ResetPasswordScreen;
