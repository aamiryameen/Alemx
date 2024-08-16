import React from 'react';
import { Text, TouchableOpacity, TouchableOpacityProps } from 'react-native';


interface Props extends TouchableOpacityProps {
  text: string;
  count: number;
  selected: boolean;
}

function TabButton({
  className,
  text,
  count,
  selected,
  ...rest
}: Props) {
  return (
    <TouchableOpacity
      className={`
        flex-row items-center justify-center px-6 py-2 rounded-xl
        ${selected && 'bg-secondary-bg'}
      `}
      {...rest}
    >
      <Text
        className={`text-sm text-txt-dm-tertiary font-int-medium ${selected && 'text-white'}`}
      >
        {text}
      </Text>
    </TouchableOpacity>
  );
}

export default TabButton;
