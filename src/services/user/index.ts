import axios from 'axios';
import { BASE_URL } from '@env';

console.log('Current BASE_URL:', BASE_URL);

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { setUserCredentials } from 'lib/utils/user';
import { getOrGenerateFCMToken } from 'lib/utils/fcm-token-manager';
import type {
  LoginReqResponse,
  VerifyRequestParams,
  RegisterRequestParams,
  EditProfileReqResponse,
  ChangePasswordReqParams,
  ChangeIdentityReqParams,
  ChangeIdentityRes,
  OauthRegisterReqData,
  OauthLoginReqData
} from 'types/services/user';
import { User } from 'types/base/User';
import { PostConfig } from 'services/posts/config';
import { OTPRequestParams } from './change-password';

export async function register(data: RegisterRequestParams) {
  // Get FCM token and add it to the request
  const fcmToken = await getOrGenerateFCMToken();
  const requestData = {
    ...data,
    device_token: fcmToken
  };

  console.log('📝 REGISTER REQUEST DATA:');
  console.log('📧 Email:', data.identity);
  console.log('🔑 Password:', data.password ? '***' : 'Not provided');
  console.log('📱 FCM Token:', fcmToken);
  console.log('🌐 API Endpoint:', `${BASE_URL}${UserConfig.register}`);
  console.log('📦 Full Request Data:', requestData);

  const res = await axios.post(`${BASE_URL}${UserConfig.register}`, requestData);
  console.log('✅ REGISTER RESPONSE:', res.data);

  return res.data;
}

export async function oauthRegister({
  data,
  idToken
}: {
  data: OauthRegisterReqData;
  idToken: string;
}) {
  // Get FCM token and add it to the request
  const fcmToken = await getOrGenerateFCMToken();
  const requestData = {
    ...data,
    device_token: fcmToken
  };

  const headers = {
    ...(data.provider === 'google' && {
      'g-token': idToken
    }),
    ...(data.provider === 'apple' && {
      'a-token': idToken,
      authorization_code: data.authorization_code
    }),
    ...(data.provider === 'twitter' && {
      't-access-token': idToken,
      authorization_code: data.authorization_code
    })
  };

  const res = await axios.post(`${BASE_URL}${UserConfig.oauthRegister}`, requestData, {
    headers
  });

  const access_token = res.headers?.['x-token'];

  if (access_token) {
    setUserCredentials({
      access_token
    });
  }

  return res.data as LoginReqResponse;
}

export async function oauthLogin({
  data,
  idToken
}: {
  data: OauthLoginReqData;
  idToken: string;
}) {
  // Get FCM token and add it to the request
  const fcmToken = await getOrGenerateFCMToken();
  const requestData = {
    ...data,
    device_token: fcmToken
  };

  const headers = {
    ...(data.provider === 'google' && {
      'g-token': idToken
    }),
    ...(data.provider === 'apple' && {
      'a-token': idToken,
      authorization_code: data.authorization_code
    }),
    ...(data.provider === 'twitter' && {
      't-access-token': idToken,
      authorization_code: data.authorization_code
    })
  };

  const res = await axios.post(`${BASE_URL}${UserConfig.oauthLogin}`, requestData, {
    headers
  });

  const access_token = res.headers?.['x-token'];

  if (access_token) {
    setUserCredentials({
      access_token
    });
  }

  return res.data as LoginReqResponse;
}

export async function login(data: RegisterRequestParams) {
  // Get FCM token and add it to the request
  const fcmToken = await getOrGenerateFCMToken();
  const requestData = {
    ...data,
    device_token: fcmToken
  };

  console.log('🔐 LOGIN REQUEST DATA:');
  console.log('📧 Email:', data.identity);
  console.log('🔑 Password:', data.password ? '***' : 'Not provided');
  console.log('📱 FCM Token:', fcmToken);
  console.log('🌐 API Endpoint:', `${BASE_URL}${UserConfig.login}`);
  console.log('📦 Full Request Data:', requestData);
  
  const res = await axios.post(`${BASE_URL}${UserConfig.login}`, requestData);
  console.log('✅ LOGIN RESPONSE:', res.data);
  const access_token = res.headers?.['x-token'];

  if (access_token) {
    setUserCredentials({
      access_token
    });
  }

  return res.data as LoginReqResponse;
}

export async function verify(data: VerifyRequestParams) {
  const res = await axios.post(`${BASE_URL}${UserConfig.verify}`, data);

  return res.data;
}

export async function getProfile() {
  const res = await client.get(UserConfig.profile);

  return res.data as LoginReqResponse;
}

export async function fillProfile(data: FormData) {
  const res = await client.post(UserConfig.profile, data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return res.data as EditProfileReqResponse;
}

export async function editProfile(data: FormData) {
  const res = await client.post(UserConfig.editProfile, data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return res.data as EditProfileReqResponse;
}

export async function addInterests(data: { interests: string[] }) {
  const res = await client.patch(UserConfig.addInterests, data);

  return res.data as EditProfileReqResponse;
}

export async function editDescriptionProfile(data: { description: string }) {
  const res = await client.patch(PostConfig.updateDescr, data, {});

  return res.data as User;
}

export async function checkResetPassword({ identity }: { identity: string }) {
  const res = await axios.post(`${BASE_URL}${UserConfig.checkResetPassword}`, {
    identity
  });

  return res.data;
}

export async function verifyResetPassword({
  user_id,
  otp_code,
  identity
}: {
  user_id: string;
  otp_code: string;
  identity: string;
}) {
  const res = await axios.post(`${BASE_URL}${UserConfig.verifyResetPassword}`, {
    user_id,
    otp_code,
    identity
  });

  return res.data;
}

export async function resetPassword({
  user_id,
  reset_token,
  new_password
}: {
  user_id: string;
  reset_token: string;
  new_password: string;
}) {
  const res = await axios.post(`${BASE_URL}${UserConfig.resetPassword}`, {
    user_id,
    reset_token,
    new_password
  });

  return res.data;
}

export async function logout() {
  try {
    const res = await client.delete(UserConfig.logout);
    return res.data;
  } catch (error) {
    console.log('Logout API error:', error);
    // Try POST method as fallback
    try {
      const res = await client.post(UserConfig.logout);
      return res.data;
    } catch (fallbackError) {
      console.log('Logout fallback also failed:', fallbackError);
      throw fallbackError;
    }
  }
}

export async function deleteAccount(otp_code: string):Promise<{success: boolean}> {
  try {
    console.log('Deleting account with OTP code:', otp_code);
    const res = await client.delete(UserConfig.deleteAccount, {data: {otp_code}});
    console.log('Delete account response:', res.data);
    return res.data;
  } catch (error) {
    console.error('Error deleting account:', error);
    throw error || 'Failed to delete account';
  }
}

export async function restoreAccount(otp_code: string):Promise<{success: boolean}> {
  try {
    const res = await client.post(UserConfig.deleteAccount, {data: {otp_code}});
    return res.data;
  } catch (error) {
    console.error('Error in restoring account:', error);
    throw error || 'Failed to restore account';
  }
}

export async function changePassword(data: ChangePasswordReqParams) {
  await client.post(UserConfig.changePassword, data);
}

export async function changeIdentity(data: ChangeIdentityReqParams) {
  const res = await client.post(UserConfig.changeIdentity, data);

  return res.data as ChangeIdentityRes;
}
export async function getBiometricToken() {
  const res = await client.post(UserConfig.biometricToken, {});
  return res.data as BiometricTokenRes;
}

export async function biometricLogin(data: BiometricLoginReqData) {
  const res = await client.post(UserConfig.biometricLogin, data);
  const access_token = res.headers?.['x-token'];

  if (access_token) {
    setUserCredentials({
      access_token
    });
  }
  return res.data;
}

export async function getSettigsMessage() {
  try {
    const res = await client.get('messenger/settings');
    return res.data;
  } catch (error) {
    console.error('Error fetching messenger settings:', error);
    throw error;
  }
}

export async function getSettingsMessageByUserId(userId: string) {
  const res = await client.get(`messenger/settings/${userId}`);
  return res.data;
}

export async function updateSettingsMessage(data) {
  const res = await client.put('messenger/settings', data);

  return res.data 
}
