import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function unlikePost(postId: number) {
  const res = await client.delete(`${PostConfig.unlikePost}?post_id=${postId}`);
  return res.data;
}
