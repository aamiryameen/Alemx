import React, { useState } from 'react';
import { Keyboard, View } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';

import useUser from 'store/user';
import Button from 'components/button';
import { sendOTP } from 'services/otp';
import OTPResend from 'components/otp-resend';
import Title from 'components/typography/title';
import OTPInput from 'components/form/otp-input';
import { showErrorToast } from 'lib/utils/toast';
import { getProfile, verify } from 'services/user';
import { setUserCredentials } from 'lib/utils/user';
import { otpCodeSchema } from 'lib/validations/otp';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import { codeArrayDefaultValues } from 'lib/utils/otp';
import { getLeftDateFromSeconds } from 'lib/utils/date';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import type {
  AuthStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import type { OTPFormData } from 'types/form/otp';

type OTPScreenProps = CompositeScreenProps<
  AuthStackScreenProps<'OTP'>,
  RootStackScreenProps<'AuthStack'>
>;

function RegisterOTPScreen({ navigation, route }: OTPScreenProps) {
  const email = route?.params?.email;
  const user_id = route?.params?.user_id;
  const setUser = useUser(state => state.setUser);
  const [hasError, setHasError] = useState(false);
  const {
    watch,
    setFocus,
    control,
    formState: { isSubmitting }
  } = useForm<OTPFormData>({
    resolver: zodResolver(otpCodeSchema),
    defaultValues: {
      codeArray: codeArrayDefaultValues
    }
  });

  const { fields } = useFieldArray({
    name: 'codeArray',
    control
  });

  const codeArrayData = watch('codeArray');
  const hasEmptyCodeField = codeArrayData?.some(
    field => field?.code?.trim() == ''
  );

  function handleFocusNext(index: number) {
    if (index === 0) {
      Keyboard.dismiss();
    } else {
      setFocus(`codeArray.${index - 1}.code`);
    }
  }

  async function handleConfirm() {
    const code = codeArrayData.map(i => i.code).join('');

    try {
      const data = await verify({
        user_id,
        email_otp_code: code
      });

      if (data.access_token && data.refresh_token) {
        setUserCredentials({
          access_token: data.access_token,
          refresh_token: data.refresh_token
        });

        const userResponse = await getProfile();

        if (userResponse.success && userResponse.data) {
          setUser(userResponse.data);
        }

        navigation.navigate('FillProfile', {
          profileData: {
            nickname: userResponse?.data?.nickname || '',
            username: userResponse?.data?.username || '',
            birthdate: userResponse?.data?.birthdate || '',
            gender: userResponse?.data?.gender || '',
            profile_photo: userResponse?.data?.profile_photo || ''
          }
        });
      } else {
        showErrorToast('We can not sign in you now, check later please');
      }
    } catch (error) {
      // @ts-ignore
      const errorMessage = error?.response?.data?.error;
      if (errorMessage === 'OTPNotFound') {
        setHasError(true);
      } else {
        setHasError(false);
      }

      console.error('Error', errorMessage);
      // showErrorToast(errorMessage);
    }
  }

  async function handleResendOTP() {
    try {
      await sendOTP({
        user_id,
        identity: email,
        purpose: 'VERIFY_IDENTITY'
      });
    } catch (err) {
      // @ts-ignore
      const error = err?.response?.data?.error;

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
    <SafeAreaView className='flex-1 bg-[#131420]'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid>
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('assets/images/logo-primary.webp')}
          />
        </View>
        <Title className='text-center mt-10 mb-3'>OTP Verification</Title>
        <TextSecondary className='text-center'>
          Enter 4-digit code that we sent to
        </TextSecondary>
        <TextSecondary className='text-center mx-16 mb-10 mt-0.5'>
          {email}
        </TextSecondary>
        <View className='flex-row justify-center items-center gap-x-4 mb-5 relative '>
          {hasError && (
            <View className='absolute top-[-30px] left-0 right-0 justify-center items-center w-full'>
              <View className='bg-orange-500 w-[100px] px-1 rounded-full'>
                <TextSecondary className='text-center text-white font-int-medium text-[12px]'>
                  Wrong code
                </TextSecondary>
              </View>
            </View>
          )}
          {fields.map((field, index) => (
            <View className={`flex`} key={field.id}>
              <OTPInput
                error={hasError}
                control={control}
                name={`codeArray.${index}.code`}
                focusNext={() => setFocus(`codeArray.${index + 1}.code`)}
                focusPrevious={() => handleFocusNext(index)}
              />
            </View>
          ))}
        </View>
        <View className='flex-1'>
          <Button
            onPress={handleConfirm}
            className='mt-3 w-[300px] self-center'
            disabled={hasEmptyCodeField || isSubmitting}>
            Confirm
          </Button>
        </View>
        <OTPResend
          disabled={isSubmitting}
          handleResend={handleResendOTP}
          className='pb-10 pt-4 items-center'
        />
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default RegisterOTPScreen;
