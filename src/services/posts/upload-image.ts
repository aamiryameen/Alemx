import { BASE_URL } from '@env';
import { PostConfig } from './config';
import axios from 'axios';
import { getAccessToken } from 'lib/utils/user';

export async function uploadPostImage(formData: FormData) {
  const token = getAccessToken();
  const res = await axios.post(
    `${BASE_URL}${PostConfig.uploadImage}`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
        'x-token': token
      }
    }
  );
  return res;
}
