import axios from 'axios';
import { BASE_URL } from '@env';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { setUserCredentials } from 'lib/utils/user';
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

export async function register(data: RegisterRequestParams) {
  const res = await axios.post(`${BASE_URL}${UserConfig.register}`, data);

  return res.data;
}

export async function oauthRegister({
  data,
  idToken
}: {
  data: OauthRegisterReqData;
  idToken: string;
}) {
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

  const res = await axios.post(`${BASE_URL}${UserConfig.oauthRegister}`, data, {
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

  const res = await axios.post(`${BASE_URL}${UserConfig.oauthLogin}`, data, {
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
  console.log('data_______________________________________', data);
  const res = await axios.post(`${BASE_URL}${UserConfig.login}`, data);
  console.log('res_______________________________________', res);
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
  console.log('data_______________________________________', data);
  const res = await client.post(UserConfig.profile, data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return res.data as EditProfileReqResponse;
}

export async function editProfile(data: FormData) {
  const res = await client.post(UserConfig.addInterests, data, {
    headers: {
      'Content-Type': 'application/json'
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
  await client.delete(UserConfig.logout);
}

export async function deleteAccount() {
  await client.delete(UserConfig.deleteAccount);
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
  return res.data as BiometricLoginRes;
}

export async function getSettigsMessage() {
  const res = await client.get('messenger/settings');

  return res.data as SettingsMessageRes;
}

export async function getSettingsMessageByUserId(userId: string) {
  const res = await client.get(`messenger/settings/${userId}`);
  return res.data as SettingsMessageRes;
}

export async function updateSettingsMessage(data) {
  console.log('data_______________________________________', data);
  const res = await client.put('messenger/settings', data);

  return res.data as SettingsMessageRes;
}
