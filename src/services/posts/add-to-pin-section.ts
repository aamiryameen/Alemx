import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function addToPinSection(
  pin_serction_name: string,
  post_id: number,
) {
  const res = await client.post(
    `${UserConfig.addToPinSection}?post_id=${post_id}&pin_serction_name=${pin_serction_name}`,
  );
  return res.data;
}
