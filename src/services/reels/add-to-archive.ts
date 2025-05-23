import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function addToArchiveReel(reelId: string) {
  const res = await client.post(`${ReelsConfig.addToArchiveReel}${reelId}`);
  return res.data;
}
