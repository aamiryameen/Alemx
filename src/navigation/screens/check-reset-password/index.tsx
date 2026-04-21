import React, { useState } from 'react';
import { View } from 'react-native';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from 'components/button';
import Title from 'components/typography/title';
import { showErrorToast } from 'lib/utils/toast';
import { checkResetPassword } from 'services/user';
import TextInput from 'components/form/text-input';
import { emailSchema } from 'lib/validations/email';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import { getLeftDateFromSeconds } from 'lib/utils/date';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import type { AuthStackScreenProps } from 'types/navigation';
import type { CheckResetPasswordFormData } from 'types/form/email';
import EmailIcon from 'assets/svgs/email.svg';


function CheckResetPasswordScreen({ navigation, }: AuthStackScreenProps<'CheckResetPassword'>) {
  const {
    control,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm<CheckResetPasswordFormData>({
    resolver: zodResolver(emailSchema),
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSend({ email }: CheckResetPasswordFormData) {
    setIsSubmitting(true);

    try {
      const res = await checkResetPassword({ identity: email });

      const user_id = res?.data?.user_id;

      setIsSubmitting(false);

      if (user_id) {
        navigation.navigate('OTPResetPassword', {
          user_id,
          identity: email,
        });
      } else {
        showErrorToast();
      }

    } catch (err) {
      // @ts-ignore
      const error = err?.response?.data?.error;

      setIsSubmitting(false);

      if (typeof error === 'string') {
        showErrorToast(error);
      }

      if (error?.message && error?.expire) {
        const errorMessage = getLeftDateFromSeconds(error?.expire);
        showErrorToast(`${error?.message}, ${errorMessage}`);
      }
    }
  } 

  return (
    <SafeAreaView className='flex-1'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid>
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('assets/images/logo-primary.webp')}
          />
        </View>
        <Title className='text-center mt-10 mb-3'>
          Forgot password ?
        </Title>
        <TextSecondary className='text-center'>
          Reset the password by writing your email
        </TextSecondary>
        <View className='flex-1 mx-5 mt-10'>
          <TextInput
            control={control}
            name='email'
            startIcon={<EmailIcon />}
            error={errors.email}
            placeholder='Enter your email'
            autoCapitalize='none'
            keyboardType='email-address'
          />
          <Button
            className='mt-3 self-center'
            onPress={handleSubmit(handleSend)}
            disabled={!isValid}
          >
            Send
          </Button>
        </View>
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default CheckResetPasswordScreen;
