// import { useQuery } from '@tanstack/react-query';

// import client from 'lib/utils/client';
// import { UserConfig } from 'services/user/config';
// import { QUERY_KEYS } from 'lib/constants/query-keys';
// import { PostData } from 'types/services/posts';

// async function getFeedPosts() {
//   const res = await client.get(UserConfig.feedPosts);

//   if (res.data.success === false) {
//     return undefined;
//   }

//   return res.data as {
//     success: boolean;
//     posts: {
//       data: PostData[];
//     };
//   };
// }

// function useFeedPosts() {
//   return useQuery({
//     queryKey: [QUERY_KEYS.getFeedPosts],
//     queryFn: getFeedPosts,
//   });
// }

// export default useFeedPosts;

import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { FEED_POSTS_LIMIT } from 'lib/constants/pagination';
import { FeedPostsData } from 'types/services/posts';

async function fetchFeedPosts({
  pageParam
}: {
  pageParam: number;
}): Promise<FeedPostsData> {
  const res = await client.get(UserConfig.feedPosts, {
    params: {
      limit: FEED_POSTS_LIMIT,
      page: pageParam || 1
    }
  });
  console.log('res', JSON.stringify(res.data, null, 2));

  return res.data as FeedPostsData;
}

function useFeedPosts() {
  return useInfiniteQuery<FeedPostsData, Error>({
    queryKey: [QUERY_KEYS.feedPosts],
    queryFn: async ({ pageParam }) =>
      fetchFeedPosts({ pageParam: (pageParam as number) || 1 }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.posts.data.length < FEED_POSTS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1
  });
}

function useRefetchFeedPosts() {
  const query = useFeedPosts();

  const refetchFeedPosts = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch user posts:', error);
    }
  };

  return {
    ...query,
    refetchFeedPosts
  };
}

export { useFeedPosts };
export default useRefetchFeedPosts;
