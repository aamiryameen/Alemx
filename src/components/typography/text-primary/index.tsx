import React from 'react';
import { Text, TextProps } from 'react-native';


interface Props extends TextProps {
  children: React.ReactNode;
}

function TextPrimary({ children, className, ...rest }: Props) {
  return (
    <Text
      className={`text-base font-sf-medium text-txt-dm-primary ${className}`}
      {...rest}
    >
      {children}
    </Text>
  );
}

export default TextPrimary;
