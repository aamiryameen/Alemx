import { useQuery, useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import type { StoryResponceData } from 'types/services/story';

import { StoryConfig } from './config';

interface StoryResponse {
  success: boolean;
  data: {
    success: boolean;
    profile: {
      id: number;
      user_id: string;
      username: string;
      nickname: string;
      profile_photo: string;
    };
    stories: StoryResponceData[];
  };
}

// #578 Corrects id transfer 
async function getMyStories({ pageParam = 1 }) {
  const res = await client.get<StoryResponse>(`${StoryConfig.getStories}/`, {
    params: {
      page: pageParam,
      limit: 18
    }
  });

  if (res.data.success === false) {
    return {
      data: [],
      success: false,
      nextPage: undefined
    };
  }

  return {
    data: res.data.data.stories,
    profile: res.data.data.profile,
    success: true,
    nextPage: res.data.data.stories.length === 18 ? pageParam + 1 : undefined
  };
}

function useMyStories() {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.getStories],
    queryFn: getMyStories,
    getNextPageParam: (lastPage) => lastPage.nextPage,
    initialPageParam: 1
  });
}

export default useMyStories;
