import { showErrorToast } from 'lib/utils/toast';
import { MF_LICENSE_KEY } from '@env';
import SDK, { RealmKeyValueStore } from 'lib/mirrorfly-sdk';
import { resetVariable } from 'lib/mirrorfly-utils';
import { getRoasterData } from 'store/redux/reduxHook';
import store from 'store/redux/store';
import { setRoasterData } from 'store/redux/roasterDataSlice';
import { clearState } from 'store/redux/clearSlice';
import { getUserIdFromJid } from 'lib/utils/chat';
import { getFCMToken } from 'lib/utils/fcm-messaging';
import { callBacks } from 'lib/mirrorfly-utils/callbacks';


type SetMFProfileData = {
  nickName: string;
  image: string;
  status?: string;
  mobileNumber?: string;
  email: string;
};

let appInitialized = false;
let currentUserJID = '';
let currentUserProfile = {};

export const getCurrentUserJid = () => currentUserJID;

    
const initializeObj = {
  apiBaseUrl: `https://alemxlimited-api.mirrorfly.com/api/v1`,
  licenseKey: MF_LICENSE_KEY,
  callbackListeners: callBacks,
};

export async function initializeMirrorflySdk() {
  const mfInit = await SDK.initializeSDK({
    apiBaseUrl: initializeObj.apiBaseUrl,
    licenseKey: initializeObj.licenseKey,
    callbackListeners: initializeObj.callbackListeners,
  });

  if (mfInit.statusCode === 200) {
    appInitialized = true;
    const data = await RealmKeyValueStore.getAll();

    // @ts-ignore
    const _extractedData = data.reduce((result, { key, value }) => {
       result[key] = value;
       return result;
    });

    currentUserJID = _extractedData?.['currentUserJID'];
    fetchCurrentUserProfile();
  }

  return mfInit
}


export async function registerMirrorFlyUser(userId: string) {
  try {
    if (currentUserJID) {
      return {
        statusCode: 409,
        message: 'Registered User',
        jid: currentUserJID,
      };
    }

    const fcmToken = await getFCMToken()

    const registerRes = await SDK.register(userId, fcmToken);

    if (registerRes.statusCode === 200) {
      const { data } = registerRes;
      const connectRes = await SDK.connect(data.username, data.password);

      if (connectRes?.statusCode === 409) {
        let jid = await SDK.getCurrentUserJid();
        let userJID = jid.userJid.split('/')[0];
        connectRes.jid = userJID;
        RealmKeyValueStore.setItem('currentUserJID', userJID);
        currentUserJID = userJID;
        fetchCurrentUserProfile(true);
        SDK.getArchivedChats(true);

        //   getUserSettings(true);
        //   updateNotificationSettings();
      }
      return connectRes;
    } else {
      showErrorToast(registerRes.message);

      return registerRes;
    }

  } catch (error) {
    console.log(error)
  }
}


export const updateMirrorFlyProfile = async ({ nickName, image, status = '', mobileNumber = '', email }: SetMFProfileData) => {
  const {
     nickName: _nickName,
     image: _image,
     status: _status,
     mobileNumber: _mobileNumber,
     email: _email,
  } = getRoasterData(getUserIdFromJid(currentUserJID));
  const updatedNickName = nickName !== undefined ? nickName : _nickName;
  const updatedImage = image !== undefined ? image : _image;
  const updatedStatus = status !== undefined ? status : _status;
  const updatedMobileNumber = mobileNumber !== undefined ? mobileNumber : _mobileNumber;
  const updatedEmail = email !== undefined ? email : _email;
  let UserInfo = await SDK.setUserProfile(
     updatedNickName,
     updatedImage,
     updatedStatus,
     updatedMobileNumber,
     updatedEmail,
  );
  return UserInfo;
};

export async function setMirrorFlyProfileData({ nickName, image, status = '', mobileNumber = '', email }: SetMFProfileData) {
  try {
    await SDK.setUserProfile(
      nickName,
      image,
      status,
      mobileNumber,
      email,
   );
  } catch (error) {
    console.log(error)
  }
}

export const fetchCurrentUserProfile = async (iq = false) => {
  if (currentUserJID) {
    const { data = {} } = await SDK.getUserProfile(getUserIdFromJid(currentUserJID), iq);
    currentUserProfile = data;
    store.dispatch(setRoasterData(data));
  }
}

export const logoutClearVariables = () => {
  resetVariable();
  currentUserJID = '';
  currentUserProfile = {};
 
  store.dispatch(clearState());
};

export const mirrorflyLogout = async () => {
  try {
     const { statusCode = '', message = '' } = await SDK.logout();
    //  if (statusCode !== 200) {
    //     showToast(message);
    //     return statusCode;
    //  }
     return statusCode;
  } catch (error) {}
};
