import axios from 'axios';
import { BASE_URL } from '@env';
import OTPConfig from './config';
import { OTPRequestParams } from 'types/services/otp';


export async function sendOTP(data: OTPRequestParams) {
  const res = await axios.post(`${BASE_URL}${OTPConfig.otp}`, data);

  return res.data
}
