import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function deletePost(post_id: number) {
  const res = await client.delete(`${UserConfig.deletePost}/${post_id}`);
  return res.data;
}
