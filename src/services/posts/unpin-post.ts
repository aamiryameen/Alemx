import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function unPinPost(post_id: number, pin_section_id: number) {
  const res = await client.delete(
    `${UserConfig.unPinPost}?post_id=${post_id}&pin_section_id=${pin_section_id}`,
  );
  return res.data;
}
