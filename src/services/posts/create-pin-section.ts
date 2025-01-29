import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function createPinSection(section_name: string) {
  const res = await client.post(
    `${UserConfig.createPinSection}?section_name=${section_name}`,
  );
  return res.data;
}
