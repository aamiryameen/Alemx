import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function addToPinSection(
  pin_section_name: string,
  post_id: number,
) {
  const res = await client.post(
    `${UserConfig.addToPinSection}?post_id=${post_id}&pin_section_name=${pin_section_name}`,
  );
  return res.data;
}
