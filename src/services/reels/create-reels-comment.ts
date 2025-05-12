import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function createReelsComment(data: {
  reel_id: number;
  content: string;
}) {
  const res = await client.post(ReelsConfig.createReelsComment, data);
  return res.data;
}
