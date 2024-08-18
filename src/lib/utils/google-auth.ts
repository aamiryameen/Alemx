import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { showErrorToast } from 'lib/utils/toast';

export async function clearGoogleCredentials() {
  try {
    await GoogleSignin.revokeAccess();
    await GoogleSignin.signOut();
  } catch {
    showErrorToast('Error happened in Google Sign out');
  }
}
