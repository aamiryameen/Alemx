import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { ReelsConfig } from './config';

export async function likeReelsComment(comment_id: number) {
  const res = await client.post(`${ReelsConfig.likeReelsComment}${comment_id}`);
  return res.data;
}
