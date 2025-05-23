import { getAccessToken } from 'lib/utils/user';
import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function uploadContentReel(formData: FormData) {
  const res = await client.post(`${ReelsConfig.uploadContentReel}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return res;
}
