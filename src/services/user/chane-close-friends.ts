import client from 'lib/utils/client';

import { UserConfig } from 'services/user/config';

export async function changeCloseFriends(data: { user_ids: string[] }) {
  console.log('data>>>>>>>>>>>>>>>>><<<<<<<<<<<<<<<', data);
  const res = await client.post(`${UserConfig.closeFriends}`, data);
  console.log('res>>>>>>>>>>>>>>>><<<<<<<<<<<<<<<', res);

  return res.data;
}
