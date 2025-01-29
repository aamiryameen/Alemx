import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function deletePinSection(section_name: string) {
  const res = await client.delete(
    `${UserConfig.deletePinSection}?section_name=${section_name}`,
  );
  return res.data;
}
