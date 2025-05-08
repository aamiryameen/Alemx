import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { FEED_REELS_LIMIT } from 'lib/constants/pagination';
import { FeedReelsData } from 'types/services/reels';
import { ReelsConfig } from './config';

async function fetchFeedReels({
  pageParam
}: {
  pageParam: number;
}): Promise<FeedReelsData> {
  const res = await client.get(
    `${ReelsConfig.feedReels}?limit=${FEED_REELS_LIMIT}&page=${pageParam || 1}`
  );

  return res.data as FeedReelsData;
}

function useFeedReels() {
  return useInfiniteQuery<FeedReelsData, Error>({
    queryKey: [QUERY_KEYS.getFeedReels],
    queryFn: async ({ pageParam }) =>
      fetchFeedReels({ pageParam: (pageParam as number) || 1 }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.data.length < FEED_REELS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1
  });
}

function useRefetchFeedReels() {
  const query = useFeedReels();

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
