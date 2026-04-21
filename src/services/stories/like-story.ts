import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function likeStory(storyId: string) {
  console.log('storyId', storyId);
  const res = await client.post(`${StoryConfig.likeStory}${storyId}`);
  return res.data;
}
