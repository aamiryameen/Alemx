import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { MY_REELS_LIMIT } from 'lib/constants/pagination';
import { FeedReelsData } from 'types/services/reels';
import { ReelsConfig } from './config';

async function fetchMyReels({
  pageParam
}: {
  pageParam: number;
}): Promise<FeedReelsData> {
  const res = await client.get(
    `${ReelsConfig.myReels}?limit=${MY_REELS_LIMIT}&page=${pageParam || 1}`
  );

  return res.data as FeedReelsData;
}

function useMyReels() {
  const query = useInfiniteQuery<FeedReelsData, Error>({
    queryKey: [QUERY_KEYS.getMyReels],
    queryFn: async ({ pageParam }) => {
      const result = await fetchMyReels({
        pageParam: (pageParam as number) || 1
      });
      return result;
    },
    getNextPageParam: (_lastPage, allPages) => {
      return allPages.length + 1;
    },
    initialPageParam: 1
  });

  return query;
}

function useRefetchMyReels() {
  const query = useMyReels();

  const refetchMyReels = async () => {
    try {
      const result = await query.refetch();
    } catch (error) {
      console.error('Failed to refetch user reels:', error);
    }
  };

  return {
    ...query,
    refetchMyReels
  };
}

export default useRefetchMyReels;
