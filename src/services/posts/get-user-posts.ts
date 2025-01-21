// import { useInfiniteQuery } from '@tanstack/react-query';

// import client from 'lib/utils/client';
// import { UserConfig } from 'services/user/config';
// import { QUERY_KEYS } from 'lib/constants/query-keys';
// import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
// import { UserPostData } from 'types/services/posts';

// async function fetchUserPosts({
//   pageParam,
// }: {
//   pageParam: number;
// }): Promise<UserPostData> {
//   const res = await client.get(UserConfig.userPosts, {
//     params: {
//       limit: POSTS_USERS_LIMIT,
//       page: pageParam || 1,
//     },
//   });

//   return res.data as UserPostData;
// }

// function useUserPosts() {
//   return useInfiniteQuery<UserPostData, Error>({
//     queryKey: [QUERY_KEYS.userPosts],
//     queryFn: async ({ pageParam }) =>
//       fetchUserPosts({ pageParam: (pageParam as number) || 1 }),
//     getNextPageParam: (lastPage, allPages) => {
//       if (!lastPage || lastPage.data.posts.length < POSTS_USERS_LIMIT)
//         return undefined;
//       return allPages.length + 1;
//     },
//     initialPageParam: 1,
//   });
// }

// export default useUserPosts;

import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POSTS_USERS_LIMIT } from 'lib/constants/pagination';
import { UserPostData } from 'types/services/posts';

async function fetchUserPosts({
  pageParam,
}: {
  pageParam: number;
}): Promise<UserPostData> {
  const res = await client.get(UserConfig.userPosts, {
    params: {
      limit: POSTS_USERS_LIMIT,
      page: pageParam || 1,
    },
  });

  return res.data as UserPostData;
}

function useUserPosts() {
  return useInfiniteQuery<UserPostData, Error>({
    queryKey: [QUERY_KEYS.userPosts],
    queryFn: async ({ pageParam }) =>
      fetchUserPosts({ pageParam: (pageParam as number) || 1 }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.data.posts.length < POSTS_USERS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
  });
}

function useRefetchUserPosts() {
  const query = useUserPosts();

  const refetchUserPosts = async () => {
    try {
      await query.refetch(); // Выполняет повторный запрос
    } catch (error) {
      console.error('Failed to refetch user posts:', error);
    }
  };

  return {
    ...query,
    refetchUserPosts,
  };
}

export default useRefetchUserPosts;
