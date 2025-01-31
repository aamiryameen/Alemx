import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function createPostComment(data: {
  post_id: number;
  content: string;
}) {
  const res = await client.post(UserConfig.postCreateComment, data);
  return res.data;
}
