import { MMKV } from 'react-native-mmkv';

export const secureStorage = new MMKV({
  id: 'secure',
  encryptionKey: 'this is secure',
});
