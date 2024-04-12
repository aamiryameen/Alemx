import React from 'react';
import Toast from 'react-native-toast-message';
import { useSafeAreaInsets } from 'react-native-safe-area-context';


function ToastContainer() {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <Toast
      position='bottom'
      topOffset={top + 10}
      bottomOffset={bottom + 20}
      visibilityTime={2000}
    />
  );
}

export default ToastContainer;
