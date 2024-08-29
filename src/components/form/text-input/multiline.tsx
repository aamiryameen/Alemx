import React from 'react';
import { TextInput, TextInputProps } from 'react-native';
import { Control, useController } from 'react-hook-form';
import { COLORS } from 'lib/colors';
import TextSecondary from 'components/typography/text-secondary';


/* eslint-disable  @typescript-eslint/no-explicit-any */
interface Props extends TextInputProps {
  name: string;
  control: Control<any>;
  label?: string;
}

function TextInputMultiline({
  name,
  control,
  label,
  className,
  ...rest
}: Props) {
  const { field } = useController({
    name,
    control,
  });

  return (
    <>
      {!!label && (
        <TextSecondary className='mb-2'>
          {label}
        </TextSecondary>
      )}
      <TextInput
        multiline
        numberOfLines={5}
        textAlignVertical='top'
        value={field.value}
        onChangeText={field.onChange}
        underlineColorAndroid='transparent'
        placeholderTextColor={COLORS.txtDmSecondary}
        className={`
          h-40 border border-brdr-primary-lm text-base leading-7 text-txt-dm-primary font-int-medium p-3 rounded-xl
          dark:bg-dark-bg-light dark:border-dark-bg-light dark:text-white 
          focus:border-primary
          ${className}
        `}
        {...rest}
      />
    </>
  );
}

export default TextInputMultiline;
