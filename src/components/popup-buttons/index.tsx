import React from 'react';
import {StyleProp, View, ViewStyle} from 'react-native';

const PopupButtons = ({
  isOpen,
  children,
  st,
  styles,
}: {
  isOpen: boolean;
  children: React.ReactNode;
  st: string;
  styles?: StyleProp<ViewStyle>;
}) => {
  return (
    isOpen && (
      <View
        style={styles ? styles : {}}
        className={`rounded-md bg-blue-1 border border-blue-2 absolute py-4 px-3 flex flex-col gap-0 ${
          isOpen ? 'flex' : 'hidden'
        } ${st}`}>
        {children}
      </View>
    )
  );
};

export default PopupButtons;
