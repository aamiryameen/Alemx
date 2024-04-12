import React from 'react';
import { Text, TextProps } from 'react-native';


interface Props extends TextProps {
  children: React.ReactNode;
}

function TextTertiary({ children, className, ...rest }: Props) {
  return (
    <Text
      className={`text-base font-sf-regular text-txt-dm-tertiary ${className}`}
      {...rest}
    >
      {children}
    </Text>
  );
}

export default TextTertiary;
