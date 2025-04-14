import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function unpinPost(post_id: string) {
  const res = await client.delete(`${PostConfig.unpinPost}${post_id}`);
  return res.data;
}
