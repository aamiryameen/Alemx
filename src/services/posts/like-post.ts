import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function likePost(postId: number) {
  const res = await client.post(`${PostConfig.likePost}?post_id=${postId}`);
  return res.data;
}
