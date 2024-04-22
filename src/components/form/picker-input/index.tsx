import React, { useRef } from 'react';
import { Picker, PickerProps } from '@react-native-picker/picker';
import { COLORS } from 'lib/colors';


interface Props extends PickerProps {
  children: React.ReactNode;
}

function PickerInput({ children, className, ...rest }: Props) {
  const pickerRef = useRef<Picker<any>>(null);

  return (
    <>
      <Picker
        ref={pickerRef}
        placeholder='Gender'
        mode='dropdown'
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          color: COLORS.txtDmPrimary,
          backgroundColor: COLORS.primaryBg,
        }}
        dropdownIconColor={COLORS.txtDmPrimary}
        {...rest}
      >
        {children}   
      </Picker>
    </>
  );
}

export default PickerInput;
