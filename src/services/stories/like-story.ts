import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function likeStory(storyId: string) {
  const res = await client.post(`${StoryConfig.likeStory}${storyId}`);
  return res.data;
}
