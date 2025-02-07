import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { StoryConfig } from './config';

export interface BlockAccessUserList {
  followers: {
    user_id: string;
    username: string;
    profile_photo: string;
    is_active: boolean;
    is_blocked: boolean;
  }[];
}

async function getUserBlockAccess(storyId: string) {
  const res = await client.get(`${StoryConfig.getUserBlockStories}${storyId}`);

  if (res.data.success === false) {
    return [];
  }

  return res.data as {
    success: boolean;
    data: BlockAccessUserList;
  };
}

function useUserBlockAccess(storyId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.getStories],
    queryFn: () => getUserBlockAccess(storyId)
  });
}

export default useUserBlockAccess;
