import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function fetchShareReelLink(reel_id: string) {
  const res = await client.get(`${ReelsConfig.shareLink}${reel_id}`);
  return res.data as {
    success: boolean;
    data: {
      url: string;
    };
  };
}
