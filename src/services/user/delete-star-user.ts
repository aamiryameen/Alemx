import client from 'lib/utils/client';

import { UserConfig } from 'services/user/config';

export async function deleteStarUser(profile_id: string) {
  const res = await client.delete(
    `${UserConfig.deleteStarredUsers}${profile_id}`
  );

  return res.data;
}
