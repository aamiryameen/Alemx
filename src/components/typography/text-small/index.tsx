import React from 'react';
import { Text, TextProps } from 'react-native';


interface Props extends TextProps {
  children: React.ReactNode;
}

function TextSmall({ children, className, ...rest }: Props) {
  return (
    <Text
      className={`text-sm font-int-medium text-txt-dm-secondary ${className}`}
      {...rest}
    >
      {children}
    </Text>
  );
}

export default TextSmall;
