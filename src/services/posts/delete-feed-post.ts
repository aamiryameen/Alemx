import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function deleteFeedPost(postId: number) {
  const res = await client.delete(
    `${PostConfig.deleteFeedPost}?post_id=${postId}`
  );
  return res.data;
}
