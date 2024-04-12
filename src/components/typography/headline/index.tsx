import React from 'react';
import { Text, TextProps } from 'react-native';


interface Props extends TextProps {
  children: React.ReactNode;
}

function Headline({ children, className, ...rest }: Props) {
  return (
    <Text
      className={`text-xl font-sf-medium text-gray-85 ${className}`}
      {...rest}
    >
      {children}
    </Text>
  );
}

export default Headline;
