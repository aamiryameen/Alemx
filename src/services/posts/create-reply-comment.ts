import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function createReplyPostComment(data: {
  post_id: number;
  content: string;
  comment_id: number;
  image_id?: number;
}) {
  const res = await client.post(PostConfig.postCreateReplyComment, data);
  return res.data;
}
