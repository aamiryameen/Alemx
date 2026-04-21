import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function reactionStory(data: {
  story_id: number;
  reaction: string;
}) {
  const res = await client.post(StoryConfig.storyReaction, data);
  return res.data;
}
