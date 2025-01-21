import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { OnePostData } from 'types/services/posts';

export async function getOnePost(post_id: number): Promise<OnePostData> {
  const res = await client.get(`${UserConfig.getOnePost}/${post_id}`);
  return res.data;
}
