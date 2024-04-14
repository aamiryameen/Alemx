import Toast from 'react-native-toast-message';


export function showErrorToast() {
  Toast.show({
    type: 'error',
    text1: 'Error occurred, try later',
  });
}
