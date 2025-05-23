import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function deleteReel(reelId: string) {
  const res = await client.delete(`${ReelsConfig.deleteReel}${reelId}`);
  return res.data;
}
