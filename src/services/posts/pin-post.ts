import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function pinPost(post_id: string) {
  const res = await client.post(`${PostConfig.pinPost}${post_id}`);
  return res.data;
}
