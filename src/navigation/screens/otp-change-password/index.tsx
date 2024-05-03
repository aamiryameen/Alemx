import React from 'react';
import { Keyboard, View } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import Button from 'components/button';
import { changePassword } from 'services/user';
import Title from 'components/typography/title';
import OTPInput from 'components/form/otp-input';
import { showErrorToast } from 'lib/utils/toast';
import { otpCodeSchema } from 'lib/validations/otp';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import type { OTPCode, OTPFormData } from 'types/form/otp';
import type { ChangePasswordStackScreenProps } from 'types/navigation';
import Toast from 'react-native-toast-message';


const otpCodeLength = 4;
const codeDefaultValue = { code: '' };
const codeArrayDefaultValues = Array(otpCodeLength).fill(codeDefaultValue) as OTPCode[];


function OTPChangePasswordScreen({ navigation, route }: ChangePasswordStackScreenProps<'OTP'>) {
  const email = route.params.email;
  const new_password = route.params.new_password;

  const {
    watch,
    setFocus,
    control,
    formState: { isSubmitting }
  } = useForm<OTPFormData>({
    resolver: zodResolver(otpCodeSchema),
    defaultValues: {
      codeArray: codeArrayDefaultValues,
    },
  });

  const { fields } = useFieldArray({
    name: 'codeArray',
    control,
  });

  const codeArrayData = watch('codeArray');
  const hasEmptyCodeField = codeArrayData?.some(field => field?.code?.trim() == '');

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
      await changePassword({ otp_code: code, new_password })

      Toast.show({
        type: 'success',
        text1: 'Successfully changed the password',
      });

      navigation.navigate('Profile');
    } catch {
      showErrorToast()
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
          OTP Verification
        </Title>
        <TextSecondary className='text-center'>
          Enter 4-digit code that we sent to your email
        </TextSecondary>
        <TextSecondary className='text-center'>
          {email}
        </TextSecondary>
        <View className='flex-row justify-center space-x-[18px] my-5'>
          {fields.map((field, index) => (
            <View className='flex' key={field.id}>
              <OTPInput
                error={false}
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
            disabled={hasEmptyCodeField}
            className='mt-3 w-[300px] self-center'
            onPress={handleConfirm}
          >
            Confirm
          </Button>
        </View>
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default OTPChangePasswordScreen;