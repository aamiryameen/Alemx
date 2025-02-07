import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function deletePostComment(comment_id: number) {
  const res = await client.delete(`${UserConfig.deleteComment}${comment_id}`);
  return res.data;
}
