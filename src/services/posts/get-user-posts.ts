import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import { UserPostData } from 'types/services/posts';
import { PostConfig } from './config';

async function fetchUserPosts({
  pageParam,
  userId
}: {
  pageParam: number;
  userId?: string | number;
}): Promise<UserPostData> {
  const res = await client.get(PostConfig.userPosts, {
    params: {
      limit: POSTS_USERS_LIMIT,
      page: pageParam || 1,
      user_id: userId
    }
  });

  return res.data as UserPostData;
}

function useUserPosts(userId?: string | number) {
  return useInfiniteQuery<UserPostData, Error>({
    queryKey: [QUERY_KEYS.userPosts, userId],
    queryFn: async ({ pageParam }) =>
      fetchUserPosts({ pageParam: (pageParam as number) || 1, userId }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.data.posts.length < POSTS_USERS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1
  });
}

function useRefetchUserPosts(userId?: string | number) {
  const query = useUserPosts(userId);

  const refetchUserPosts = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch user posts:', error);
    }
  };

  return {
    ...query,
    refetchUserPosts
  };
}

export default useRefetchUserPosts;
