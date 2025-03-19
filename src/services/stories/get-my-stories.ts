import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import type { StoryResponceData } from 'types/services/story';

import { StoryConfig } from './config';

async function getMyStories() {
  const res = await client.get(`${StoryConfig.getStories}/`);

  if (res.data.success === false) {
    return {
      data: [],
      success: false
    };
  }

  return res.data as {
    success: boolean;
    data: StoryResponceData[];
  };
}

function useMyStories() {
  return useQuery({
    queryKey: [QUERY_KEYS.getStories],
    queryFn: getMyStories
  });
}

export default useMyStories;
