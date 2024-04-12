import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';


interface Props extends TouchableOpacityProps {
  children: React.ReactNode;
}

function IconButton({ children, className, ...rest }: Props) {
  return (
    <TouchableOpacity
      className={`items-center justify-center rounded-2xl ${className}`}
      {...rest}
    >
      {children}
    </TouchableOpacity>
  );
}

export default IconButton;
