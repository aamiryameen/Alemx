import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function unlikePostComment(comment_id: number) {
  const res = await client.post(
    `${UserConfig.unlikePostComment}?comment_id=${comment_id}`,
  );
  return res.data;
}
