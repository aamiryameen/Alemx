import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { OnePostData } from 'types/services/posts';
import { PostConfig } from './config';

export async function getOnePost(post_id: number): Promise<OnePostData> {
  const res = await client.get(`${PostConfig.getOnePost}/${post_id}`);
  return res.data;
}
