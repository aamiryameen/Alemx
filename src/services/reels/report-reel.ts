import client from 'lib/utils/client';
import { PostConfig } from '../posts/config';

export async function reportReel(data: {
  content_type: string;
  content_id: number;
  report: string;
  report_category: string;
}) {
  console.log("data+++++++++++-----------+++++data",data)
  // Use posts report endpoint since reels report endpoint returns 404
  const res = await client.post(PostConfig.reportPost, data);
  return res.data;
}
