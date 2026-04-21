import { PermissionsAndroid, Platform } from 'react-native';
// import {
//   check,
//   request,
//   RESULTS,
//   PERMISSIONS,
//   openSettings,
// } from 'react-native-permissions';
import { PERMISSIONS, RESULTS, check, openSettings, request, requestMultiple } from 'react-native-permissions';
import { IS_ANDROID } from 'lib/constants/platform';
import { RealmKeyValueStore } from 'lib/mirrorfly-sdk';


export async function requestMicrophonePermission() {
  // const permission = IS_IOS ? PERMISSIONS.IOS.MICROPHONE : PERMISSIONS.ANDROID.RECORD_AUDIO;

  // const result = await check(permission);

  try {
    const grants = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE!,
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE!,
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO!,
    ]);

    console.log('write external storage', grants);

    if (
      grants['android.permission.WRITE_EXTERNAL_STORAGE'] ===
        PermissionsAndroid.RESULTS.GRANTED &&
      grants['android.permission.READ_EXTERNAL_STORAGE'] ===
        PermissionsAndroid.RESULTS.GRANTED &&
      grants['android.permission.RECORD_AUDIO'] ===
        PermissionsAndroid.RESULTS.GRANTED
    ) {
      console.log('Permissions granted');
    } else {
      console.log('All required permissions not granted');
      return;
    }
  } catch (err) {
    console.warn(err);
    return;
  }
  // switch (result) {
  //   case RESULTS.UNAVAILABLE:
  //     console.log('Microphone is not available on this device.');
  //     break;
  //   case RESULTS.DENIED:
  //     const requestResult = await request(permission);

  //     if (requestResult === RESULTS.GRANTED) {
  //       console.log('Microphone permission granted.');
  //     } else {
  //       console.log('Microphone permission denied.');
  //     }
  //     break;
  //   case RESULTS.GRANTED:
  //     console.log('Microphone permission already granted.');
  //     break;
  //   case RESULTS.BLOCKED:
  //     console.log('Microphone permission is blocked. Ask the user to enable it in settings.');
  //     break;
  // }
}

export async function checkFileReadPermission() {
  const isAndroid13 = IS_ANDROID && Number(Platform.Version) >= 33

  if (IS_ANDROID) {
    try {
      const grants = await PermissionsAndroid.requestMultiple(
        isAndroid13
          ? [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO!, PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO!]
          : [
              PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE!,
              PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE!,
              PermissionsAndroid.PERMISSIONS.RECORD_AUDIO!,
            ],
      );

      console.warn('write external storage', grants);

      if (
        isAndroid13
          ? grants['android.permission.RECORD_AUDIO'] === PermissionsAndroid.RESULTS.GRANTED
          : grants['android.permission.WRITE_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED &&
            grants['android.permission.READ_EXTERNAL_STORAGE'] === PermissionsAndroid.RESULTS.GRANTED &&
            grants['android.permission.RECORD_AUDIO'] === PermissionsAndroid.RESULTS.GRANTED
      ) {
        console.log('permissions granted');
      } else {
        console.log('All required permissions not granted');

        return;
      }
    } catch (err) {
      console.log(err);
      return;
    }
}}

export const requestStoragePermission = async () => {
  switch (true) {
     case Platform.OS === 'ios':
        const iosPermission = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
        if (iosPermission === RESULTS.GRANTED || iosPermission === RESULTS.LIMITED) {
           return RESULTS.GRANTED;
        }
        break;
     case Platform.OS === 'android' && Platform.Version <= 32: // Android Version 32 and below
        return await request(PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE);
     default:
        const androidPermissions = await requestMultiple([
           PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
           PERMISSIONS.ANDROID.READ_MEDIA_VIDEO,
        ]); // Android Version 33 and above
        if (
           androidPermissions[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES] === RESULTS.GRANTED ||
           androidPermissions[PERMISSIONS.ANDROID.READ_MEDIA_VIDEO] === RESULTS.GRANTED
        ) {
           return RESULTS.GRANTED;
        } else if (
           androidPermissions[PERMISSIONS.ANDROID.READ_MEDIA_IMAGES] === RESULTS.BLOCKED ||
           androidPermissions[PERMISSIONS.ANDROID.READ_MEDIA_VIDEO] === RESULTS.BLOCKED
        ) {
           return RESULTS.BLOCKED;
        } else {
           return RESULTS.DENIED;
        }
  }
};

export const requestMicroPhonePermission = async () => {
  return request(Platform.OS === 'android' ? PERMISSIONS.ANDROID.RECORD_AUDIO : PERMISSIONS.IOS.MICROPHONE);
};

export const audioRecordPermission = async () => {
  const mic_permission = await RealmKeyValueStore.getItem('mic_permission');
  const storage_permission = await RealmKeyValueStore.getItem('storage_permission');
  const micpermission = await requestMicroPhonePermission();
  const imageReadPermission = await requestStoragePermission();
  if (micpermission === 'granted' && imageReadPermission === 'granted') {
     return 'granted';
  } else if (mic_permission || storage_permission) {
     openSettings();
  } else if (micpermission === RESULTS.BLOCKED) {
     RealmKeyValueStore.setItem('mic_permission', 'true');
  } else if (imageReadPermission === RESULTS.BLOCKED) {
     RealmKeyValueStore.setItem('storage_permission', 'true');
  }
};