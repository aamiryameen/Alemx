import React from 'react';
import { Text, TouchableOpacity, TouchableOpacityProps } from 'react-native';


export type MenuSheetButtonProps = TouchableOpacityProps & {
  text: string;
  icon: React.JSX.Element;
};

function MenuSheetButton({ text, icon, className, ...rest }: MenuSheetButtonProps) {
  return (
    <TouchableOpacity className={`flex-row items-center ${className}`} {...rest}>
      {icon}
      <Text className='text-base font-normal text-lm-primary ml-4'>
        {text}
      </Text>
    </TouchableOpacity>
  );
}

export default MenuSheetButton;
