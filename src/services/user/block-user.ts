import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function blockUser(user_id: string) {
  const res = await client.post(`${UserConfig.blockUsers}${user_id}`);
  return res.data;
}

export async function unBlockUser(user_id: string) {
  const res = await client.delete(`${UserConfig.blockUsers}${user_id}`);
  return res.data;
}

export async function reportUser(user_id: string, reason: string, files?: string) {
  const formData = new FormData();
  formData.append('data', reason);
  if (files) {
    formData.append('files', files);
  }
  
  const res = await client.post(`${UserConfig.reportUser}/${user_id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return res.data;
}
