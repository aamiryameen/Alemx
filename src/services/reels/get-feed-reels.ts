import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { FEED_REELS_LIMIT } from 'lib/constants/pagination';
import { FeedReelsData } from 'types/services/reels';
import { ReelsConfig } from './config';

async function fetchFeedReels({
  pageParam,
  type
}: {
  pageParam: number;
  type?: 'recommendation' | 'friends';
}): Promise<FeedReelsData> {
  const res = await client.get(`${ReelsConfig.feedReels}`, {
    params: {
      limit: FEED_REELS_LIMIT,
      page: pageParam || 1,
      ...(type && { filter_type: type })
    }
  });
  return res.data as FeedReelsData;
}

function useFeedReels(type?: 'recommendation' | 'friends') {
  return useInfiniteQuery<FeedReelsData, Error>({
    queryKey: [QUERY_KEYS.getFeedReels, type],
    queryFn: async ({ pageParam }) =>
      fetchFeedReels({ pageParam: (pageParam as number) || 1, type }),
    getNextPageParam: (_lastPage, allPages) => {
      return allPages.length + 1;
    },
    initialPageParam: 1
  });
}

function useRefetchFeedReels(type?: 'recommendation' | 'friends') {
  const query = useFeedReels(type);

  const refetchFeedReels = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch user reels:', error);
    }
  };

  return {
    ...query,
    refetchFeedReels
  };
}

export default useRefetchFeedReels;
