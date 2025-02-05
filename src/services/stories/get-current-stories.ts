import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { UserConfig } from 'services/user/config';

async function getCurrentStories(user_id: number) {
  const res = await client.get(`${UserConfig.currentStory}?user_id=${user_id}`);

  if (res.data.success === false) {
    return null;
  }

  return res.data as any;
}

function useCurrentStories(user_id: number) {
  return useQuery({
    queryKey: [QUERY_KEYS.feedStories],
    queryFn: () => getCurrentStories(user_id)
  });
}

export async function getNextPrevStory(userId: number) {
  try {
    const response = await client.get(
      `${UserConfig.currentStory}?user_id=${userId}`
    );
    return response.data;
  } catch (error) {
    console.error('Ошибка при получении историй:', error);
    return null;
  }
}

export default useCurrentStories;
