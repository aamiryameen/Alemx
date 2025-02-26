import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function deletePinSection(section_name: string) {
  const res = await client.delete(
    `${PostConfig.deletePinSection}?section_name=${section_name}`
  );
  return res.data;
}
