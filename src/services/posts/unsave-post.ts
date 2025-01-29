import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function unSavePost(post_id: number) {
  const res = await client.delete(`${UserConfig.unSavePosts}/${post_id}`);
  return res.data;
}
