import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export async function deleteStory(story_id: string) {
  const res = await client.delete(
    `${UserConfig.deleteStory}?story_id=${story_id}`,
  );
  return res.data;
}
