import client from 'lib/utils/client';
import { StoryConfig } from './config';

export async function createStoryComment(data: {
  story_id: number;
  content: string;
  image_id?: number;
}) {
  const res = await client.post(StoryConfig.storyCreateComment, data);
  return res.data;
}
