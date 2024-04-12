import React, { useRef } from 'react';
import { Picker, PickerProps } from '@react-native-picker/picker';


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
        style={{ position: 'absolute', top: 0, right: 0 }}
        {...rest}
      >
        {children}   
      </Picker>
    </>
  );
}

export default PickerInput;
