import { useQuery } from '@tanstack/react-query';

import type { StoryData } from 'types/services/story';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { StoryConfig } from './config';

async function getCurrentStories(user_id: string) {
  const res = await client.get(
    `${StoryConfig.currentStory}?user_id=${user_id}`
  );
  console.log(
    'res: =======================current soooooooooooo' +
      JSON.stringify(res.data.data.stories.length, null, 2)
  );
  if (res.data.success === false) {
    return null;
  }

  return res.data as { success: boolean; data: StoryData };
}

function useCurrentStories(user_id: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.currentStories, user_id],
    queryFn: () => getCurrentStories(user_id)
  });
}

export async function getNextPrevStory(userId: number) {
  try {
    const response = await client.get(
      `${StoryConfig.currentStory}?user_id=${userId}`
    );
    return response.data;
  } catch (error) {
    console.error('Error get stories:', error);
    return null;
  }
}

export default useCurrentStories;
