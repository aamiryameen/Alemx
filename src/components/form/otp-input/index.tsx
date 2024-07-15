import React from 'react';
import {
  View,
  TextInputProps,
  TextInput as Input,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from 'react-native';
import { Control, useController } from 'react-hook-form';


/* eslint-disable  @typescript-eslint/no-explicit-any */
interface Props extends TextInputProps {
  name: string;
  error: boolean;
  control: Control<any>;
  focusNext: () => void;
  focusPrevious: () => void;
}

function OTPInput({
  name,
  control,
  error,
  className,
  focusNext,
  focusPrevious,
  ...rest
}: Props) {
  const { field } = useController({
    name,
    control,
  });

  const handleChangeText = (value: string) => {
    field.onChange(value);

    if (value && !field.value) {
      focusNext();
    }

    if (!value && !field.value) {
      focusPrevious();
    }
  };

  const handleKeyPress = (event: NativeSyntheticEvent<TextInputKeyPressEventData>) => {
    if (event.nativeEvent.key === 'Backspace' && !field.value) {
      focusPrevious();
    }
  };

  return (
    <View className='h-[58px] w-[60px] max-w-[60px] flex-row justify-center items-center'>
      <Input
        maxLength={1}
        ref={field.ref}
        value={field.value}
        keyboardType='number-pad'
        onKeyPress={handleKeyPress}
        onChangeText={handleChangeText}
        className={`
          w-full h-full text-lg text-txt-dm-secondary font-int-medium leading-[20px] text-center border border-brdr-primary-dm rounded-2xl
          focus:border-primary focus:text-txt-dm-primary
          ${error && 'border-red'}
          ${className}
        `}
        {...rest}
      />
    </View>
  );
}

export default OTPInput;
