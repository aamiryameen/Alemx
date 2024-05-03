import Toast from 'react-native-toast-message';


export function showErrorToast(text2?: string) {
  Toast.show({
    type: 'error',
    text1: 'Error occurred, try later',
    ...(text2 ? { text2 } : {})
  });
}
