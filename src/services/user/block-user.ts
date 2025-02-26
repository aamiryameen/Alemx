import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function blockUser(user_id: string) {
  const res = await client.post(`${UserConfig.blockUsers}/${user_id}`);
  return res.data;
}

export async function unBlockUser(user_id: string) {
  const res = await client.delete(`${UserConfig.blockUsers}/${user_id}`);
  return res.data;
}
