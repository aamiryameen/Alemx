import client from 'lib/utils/client';
import { PostConfig } from './config';

export async function addToPinSection(
  pin_section_name: string,
  post_id: number
) {
  const res = await client.post(
    `${PostConfig.addToPinSection}?post_id=${post_id}&pin_section_name=${pin_section_name}`
  );
  return res.data;
}
