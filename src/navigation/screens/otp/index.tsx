import React from 'react';
import { Keyboard, View } from 'react-native';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { CompositeScreenProps } from '@react-navigation/native';

import Button from 'components/button';
import { verify } from 'services/user';
import Title from 'components/typography/title';
import OTPInput from 'components/form/otp-input';
import { showErrorToast } from 'lib/utils/toast';
import { setUserCredentials } from 'lib/utils/user';
import { otpCodeSchema } from 'lib/validations/otp';
import LoadingModal from 'components/modals/loading';
import KeyboardAvoid from 'components/keyboard-avoid';
import TextLink from 'components/typography/text-link';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';
import type {
  AuthStackScreenProps,
  RootStackScreenProps,
} from 'types/navigation';
import type { OTPCode, OTPFormData } from 'types/form/otp';


type OTPScreenProps = CompositeScreenProps<
  AuthStackScreenProps<'OTP'>,
  RootStackScreenProps<'AuthStack'>
>;

const otpCodeLength = 4;
const codeDefaultValue = { code: '' };
const codeArrayDefaultValues = Array(otpCodeLength).fill(codeDefaultValue) as OTPCode[];

function OTPScreen({ navigation, route }: OTPScreenProps) {
  const email = route.params.email;
  const user_id = route.params.user_id;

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
      const data = await verify({
        user_id,
        email_otp_code: code,
      });

      setUserCredentials({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
      });

      navigation.navigate('FillProfile');
    } catch (error) {
      // @ts-ignore
      const errorMessage = error.response.data;

      showErrorToast(errorMessage);
    }
  }

  return (
    <SafeAreaView className='flex-1'>
      {isSubmitting && <LoadingModal />}
      <KeyboardAvoid>
        <View className='items-center justify-center mt-10'>
          <StyledFastImage
            className='h-[26px] w-[95px]'
            source={require('assets/images/logo.png')}
          />
        </View>
        <Title className='text-center mt-10 mb-3'>
          OTP Verification
        </Title>
        <TextSecondary className='text-center'>
          Enter 4-digit code that we sent to
        </TextSecondary>
        <TextSecondary className='text-center mx-16 mb-10 mt-0.5'>
          {email}
        </TextSecondary>
        <View className='flex-row justify-center space-x-[18px] mb-5'>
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

export default OTPScreen;
