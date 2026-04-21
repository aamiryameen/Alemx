import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { POST_SEARCH_LIMIT, POSTS_USERS_LIMIT } from 'lib/constants/pagination';

import type { PostData } from 'types/services/posts';

import { PostConfig } from './config';

interface PostDataResponse {
  success: boolean;
  posts: {
    data: PostData[];
  };
  total: number;
}

async function fetchSearchPosts({
  pageParam,
  searchValue
}: {
  pageParam: number;
  searchValue: string;
}): Promise<PostDataResponse> {
  const res = await client.get(
    `${
      PostConfig.feedSearch
    }?search_text=${searchValue}&limit=${POST_SEARCH_LIMIT}&page=${
      pageParam || 1
    }`
  );

  return res.data as PostDataResponse;
}

function useSearchPosts(searchValue: string) {
  return useInfiniteQuery<PostData[], Error>({
    queryKey: [QUERY_KEYS.getSearchPosts, searchValue],
    queryFn: async ({ pageParam }) =>
      fetchSearchPosts({ pageParam: (pageParam as number) || 1, searchValue }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.posts.data.length < POSTS_USERS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1
  });
}

function useRefetchSearchPosts(searchValue: string) {
  const query = useSearchPosts(searchValue);

  const refetchSearchPosts = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch search posts:', error);
    }
  };

  return {
    ...query,
    refetchSearchPosts
  };
}

export default useRefetchSearchPosts;
