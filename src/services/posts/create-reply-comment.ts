import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function createReplyPostComment(data: {
  post_id: number;
  content: string;
  comment_id: number;
}) {
  const res = await client.post(UserConfig.postCreateReplyComment, data);
  return res.data;
}
