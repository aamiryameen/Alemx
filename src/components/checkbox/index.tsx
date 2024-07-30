import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

import { COLORS } from 'lib/colors';
import CheckIcon from 'assets/svgs/check-small.svg';


interface Props extends TouchableOpacityProps {
  checked: boolean;
}

function Checkbox({ className, checked,  ...rest }: Props) {
  return (
    <TouchableOpacity
      hitSlop={15}
      className={`
        w-5 h-5 items-center justify-center border-2 border-brdr-primary-lm mr-1.5
        ${checked && 'bg-red border-red'}
      `}
      {...rest}
    >
      {checked && (
        <CheckIcon
          width={16}
          height={16}
          fill={COLORS.black}
        />
      )}
    </TouchableOpacity>
  );
}

export default Checkbox;
