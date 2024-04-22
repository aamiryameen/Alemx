import React, { useRef } from 'react';
import {
  Pressable,
  TextInputProps,
  TextInput as Input,
} from 'react-native';
import {
  Control,
  FieldError,
  useController,
} from 'react-hook-form';

import Caption from 'components/typography/caption';
import EditIcon from '../../../../assets/svgs/edit.svg';
import IconButton from 'components/icon-button';


interface Props extends TextInputProps {
  name: string;
  control: Control<any>;
  error: FieldError | undefined;
  startIcon?: React.ReactNode;
}

function NicknameInput({
  name,
  control,
  error,
  className,
  ...rest
}: Props) {
  const ref = useRef<Input>(null);

  const { field } = useController({
    name,
    control,
  });

  return (
    <>
      <Pressable
        onPress={ref.current?.focus}
        className='flex-row items-center max-w-[200px] h-[44px] mb-3'
      >
        <Input
          ref={ref}
          value={field.value}
          onChangeText={field.onChange}
          maxLength={20}
          className={`
            h-full w-auto text-base text-txt-dm-primary font-sf-medium mr-4
            ${className}
          `}
          {...rest}
        />
        <IconButton onPress={ref.current?.focus}>
          <EditIcon
            width={12}
            height={12}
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
