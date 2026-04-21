import client from 'lib/utils/client';

import { UserConfig } from 'services/user/config';

export async function addStarUser(profile_id: string) {
  const res = await client.post(`${UserConfig.addStarredUsers}${profile_id}`);

  return res.data;
}
