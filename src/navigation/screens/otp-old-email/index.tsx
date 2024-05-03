import React from 'react';
import { Keyboard, View } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Button from 'components/button';
import Title from 'components/typography/title';
import OTPInput from 'components/form/otp-input';
import { otpCodeSchema } from 'lib/validations/otp';
import KeyboardAvoid from 'components/keyboard-avoid';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import type { OTPCode, OTPFormData } from 'types/form/otp';
import type { ChangeEmailStackScreenProps } from 'types/navigation';


const otpCodeLength = 4;
const codeDefaultValue = { code: '' };
const codeArrayDefaultValues = Array(otpCodeLength).fill(codeDefaultValue) as OTPCode[];


function OTPOldEmailScreen({ navigation }: ChangeEmailStackScreenProps<'OldEmailOTP'>) {
  const user = useUser(state => state.user);

  const {
    watch,
    setFocus,
    control,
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

  function handleContinue() {
    const code = codeArrayData.map(i => i.code).join('');

    navigation.navigate('AddNewEmail', {
      old_identity_otp_code: code,
    });
  }

  return (
    <SafeAreaView className='flex-1'>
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
          {user?.email}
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
            onPress={handleContinue}
          >
            Continue
          </Button>
        </View>
      </KeyboardAvoid>
    </SafeAreaView>
  );
}

export default OTPOldEmailScreen;
