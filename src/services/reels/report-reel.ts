import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function reportReel(data: {
  content_type: string;
  content_id: number;
  report: string;
  report_category: string;
}) {
  const res = await client.post(ReelsConfig.reportReel, data);
  return res.data;
}
