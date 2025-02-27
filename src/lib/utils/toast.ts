import Toast from 'react-native-toast-message';

export function showErrorToast(text2?: string) {
  Toast.show({
    type: 'error',
    text1: 'Error occurred',
    ...(text2 ? { text2 } : {})
  });
}

export function showSuccessToast(text2?: string) {
  Toast.show({
    type: 'success',
    text1: 'Success!',
    ...(text2 ? { text2 } : {})
  });
}

export function showWarningToast(text2?: string) {
  Toast.show({
    type: 'warning',
    text1: 'Success!',
    ...(text2 ? { text2 } : {})
  });
}
