import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function createPinSection(section_name: string) {
  const res = await client.post(
    `${PostConfig.createPinSection}?section_name=${section_name}`
  );
  return res.data;
}
