import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function savePost(post_id: number) {
  const res = await client.post(`${UserConfig.savePost}/${post_id}`);
  return res.data;
}
