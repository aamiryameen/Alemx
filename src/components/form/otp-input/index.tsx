import React from 'react';
import {
  View,
  TextInputProps,
  TextInput as Input,
  NativeSyntheticEvent,
  TextInputKeyPressEventData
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
    control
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

  const handleKeyPress = (
    event: NativeSyntheticEvent<TextInputKeyPressEventData>
  ) => {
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
          w-full h-full text-lg font-int-medium leading-[20px] text-center border border-brdr-primary-lm rounded-2xl
          focus:border-primary text-txt-dm-primary
          ${error && 'border-orange-500 opacity-80 bg-[#FFA4681A]'}
          ${className}
        `}
        {...rest}
      />
    </View>
  );
}

export default OTPInput;
