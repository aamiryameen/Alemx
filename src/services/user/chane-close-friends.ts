import client from 'lib/utils/client';

import { UserConfig } from 'services/user/config';

export async function changeCloseFriends(data: { user_ids: string[] }) {
  const res = await client.post(`${UserConfig.closeFriends}`, data);

  return res.data;
}
