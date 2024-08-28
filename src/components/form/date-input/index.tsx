import React from 'react';
import { Text, Pressable } from 'react-native';
import { FieldError } from 'react-hook-form';
import DatePicker, { DatePickerProps } from 'react-native-date-picker';

import { getFullDate } from 'lib/utils/date';


interface Props extends DatePickerProps {
  togglePicker: () => void;
  selectedDate?: Date;
  error: FieldError | undefined;
}

function DateInput({
  error,
  selectedDate,
  togglePicker,
  ...rest
}: Props) {
  return (
    <>
      <Pressable
        onPress={togglePicker}
        className={`
          flex-row items-center w-full h-14 border border-brdr-primary-lm rounded-2xl
          ${rest.open && 'border-primary'}
          ${error && 'border-red'}
        `}
      >
        <Text
          className={`
            text-base text-txt-dm-secondary font-int-medium pl-4
            ${selectedDate && 'text-txt-dm-primary'}
          `}
        >
          {selectedDate ? getFullDate(selectedDate) : 'Date of birth *'}
        </Text>
      </Pressable>
      <DatePicker
        modal
        mode='date'
        {...rest}
      />
    </>
  );
}

export default DateInput;
