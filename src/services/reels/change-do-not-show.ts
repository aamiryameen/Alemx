import client from 'lib/utils/client';

import { ReelsConfig } from './config';

export async function changeDoNotShow(data: {
  data: {
    reel_id: string;
    block_people: string[];
  };
}) {
  const res = await client.patch(`${ReelsConfig.changeBlockPeople}`, {
    data: data
  });

  return res.data;
}
