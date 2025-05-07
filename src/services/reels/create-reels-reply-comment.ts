import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function createReplyReelsComment(data: {
  reel_id: number;
  content: string;
  comment_id: number;
}) {
  const res = await client.post(ReelsConfig.createReplyReelsComment, data);
  return res.data;
}
