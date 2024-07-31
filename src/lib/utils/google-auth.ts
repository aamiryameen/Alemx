import { GoogleSignin } from '@react-native-google-signin/google-signin';

export async function clearGoogleCredentials() {
  await GoogleSignin.revokeAccess();
  await GoogleSignin.signOut();
}
