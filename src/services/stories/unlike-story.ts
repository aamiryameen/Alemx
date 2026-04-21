import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function unlikeStory(storyId: string) {
  const res = await client.post(`${StoryConfig.unlikeStory}${storyId}`);
  return res.data;
}
