import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PostData } from 'types/services/posts';

async function getFeedPosts() {
  const res = await client.get(UserConfig.feedPosts);

  if (res.data.success === false) {
    return undefined;
  }

  return res.data as {
    success: boolean;
    posts: {
      data: PostData[];
    };
  };
}

function useFeedPosts() {
  return useQuery({
    queryKey: [QUERY_KEYS.getFeedPosts],
    queryFn: getFeedPosts,
  });
}

export default useFeedPosts;
