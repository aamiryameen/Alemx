import axios from 'axios';
import { BASE_URL } from '@env';
import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import {
  LoginReqResponse,
  VerifyRequestParams,
  RegisterRequestParams,
  FillProfileReqResponse,
} from 'types/services/user';


export async function register(data: RegisterRequestParams) {
  const res = await axios.post(`${BASE_URL}${UserConfig.register}`, data);

  return res.data
}

export async function login(data: RegisterRequestParams) {
  const res = await axios.post(`${BASE_URL}${UserConfig.login}`, data);

  return res.data as LoginReqResponse;
}

export async function verify(data: VerifyRequestParams) {
  const res = await axios.post(`${BASE_URL}${UserConfig.verify}`, data);

  return res.data;
}

export async function fillProfile(data: FormData) {
  const res = await client.post(UserConfig.profile, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return res.data as FillProfileReqResponse;
}
