import { BASE_URL } from '@env';
import { PostConfig } from './config';
import { getAccessToken } from 'lib/utils/user';
import client from 'lib/utils/client';

export async function uploadPostImage(formData: FormData) {
  const token = getAccessToken();
  const res = await client.post(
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
