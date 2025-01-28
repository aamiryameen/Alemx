import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function blockAccessUser(data: {
  blocked_id: string;
  story_id: string;
}) {
  const res = await client.post(UserConfig.blockAccessUser, data);
  return res.data;
}
