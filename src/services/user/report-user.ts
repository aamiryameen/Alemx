import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

interface ReportUserData {
  reported_profile_id: number;  // Changed to number only since the API expects numeric ID
  report_category: string;
  notes: string;
}

export async function reportUser(data: ReportUserData) {
  const res = await client.post(`${UserConfig.reportUser}`, data);
  return res.data;
}
