import axios from 'axios';
import { BASE_URL } from '@env';
import { getAccessToken } from 'lib/utils/user';

console.log('BASE_URL........<<<<', BASE_URL);
const client = axios.create({
  baseURL: BASE_URL,
  timeout: 300000, // 5 minutes for large uploads
  maxContentLength: Infinity,
  maxBodyLength: Infinity,
  headers: {
    'Content-Type': 'application/json'
  }
});

client.interceptors.request.use(
  async config => {
    const accessToken = getAccessToken();

    if (accessToken) {
      config.headers['x-token'] = accessToken;
      console.log('Access token:', accessToken);
    }
    if (config.data instanceof FormData) {
      config.headers['Content-Type'] = 'multipart/form-data';
    }

    return config;
  },
  async error => {
    return error;
  }
);

client.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    return Promise.reject(error);
  }
);

export default client;
