import React, { useRef } from 'react';
import {
  Pressable,
  TextInputProps,
  TextInput as Input,
} from 'react-native';
import { FieldError } from 'react-hook-form';

import Caption from 'components/typography/caption';
import EditIcon from 'assets/svgs/edit.svg';
import IconButton from 'components/icon-button';


interface Props extends TextInputProps {
  error: FieldError | undefined;
  startIcon?: React.ReactNode;
  value: string;
}

function NicknameInput({
  error,
  className,
  value = '',
  ...rest
}: Props) {
  const ref = useRef<Input>(null);

  function handleFocus() {
    ref.current?.focus();
  }


  return (
    <>
      <Pressable
        onPress={handleFocus}
        hitSlop={20}
        className='flex-row items-center max-w-[200px] h-[44px] mb-3'
      >
        <Input
          ref={ref}
          value={value}
          maxLength={20}
          className={`
            h-full w-auto text-base text-txt-dm-primary font-int-medium mr-4
            ${className}
          `}
          {...rest}
        />
        <IconButton onPress={handleFocus}>
          <EditIcon
            width={12}
            height={12}
            hitSlop={20}
          />
        </IconButton>
      </Pressable>
      {error && (
        <Caption className='mb-2 text-red'>
          {error.message}
        </Caption>
      )}
    </>
  );
}

export default NicknameInput;
