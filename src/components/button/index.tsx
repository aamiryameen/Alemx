import React from 'react';
import { Text, TouchableOpacity, TouchableOpacityProps } from 'react-native';
import ButtonStyles from './ButtonStyles';


type ButtonVariant = keyof typeof ButtonStyles;

interface Props extends TouchableOpacityProps {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

function Button({
  children,
  className,
  variant = 'primary',
  ...rest
}: Props) {
  return (
    <TouchableOpacity
      className={`
        w-full flex-row justify-center items-center h-[48px] rounded-lg
        ${ButtonStyles[variant].touchable}
        ${rest.disabled && 'bg-[#1F243A]'}
        ${className}
      `}
      {...rest}
    >
      <Text
        className={`
          text-lg font-sf-semibold text-center uppercase
          ${ButtonStyles[variant].text}
          ${rest.disabled && 'text-txt-dm-secondary'}
        `}
      >
        {children}
      </Text>
    </TouchableOpacity>
  );
}

export default Button;