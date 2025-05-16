import axios from 'axios';
import { BASE_URL } from '@env';
import { getAccessToken } from 'lib/utils/user';

const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

client.interceptors.request.use(
  async config => {
    const accessToken = getAccessToken();

    if (accessToken) {
      config.headers['x-token'] = accessToken;
      console.log(accessToken)
    }

    return config;
  },
  async error => {
    return error;
  },
);

client.interceptors.response.use(
  response => {
    return response;
  },
  error => {
    return Promise.reject(error);
  },
);

export default client;
