import client from 'lib/utils/client';

import { UserConfig } from 'services/user/config';

import type { User } from 'types/base/User';

export async function changeAdvIntensity(
  type: 'EASY' | 'MIDDLE' | 'POR' | 'WITHOUT'
) {
  const res = await client.patch(`${UserConfig.changeAdvIntensity}${type}`);
  return res.data as User;
}
