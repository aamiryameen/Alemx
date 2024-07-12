import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';


async function fetchMyFollowers({ pageParam }: { pageParam: number }) {
  const limit = 20;

  const params = {
    limit,
    last_key: pageParam,
  };

  const res = await client.get(UserConfig.followers, {
    params,
    paramsSerializer: {
      indexes: null,
    },
  });

  return res.data;
}

function useMyFollowers() {
  return useInfiniteQuery({
    queryKey: [QUERY_KEYS.myFollowers],
    queryFn: fetchMyFollowers,
    getNextPageParam: (lastPage) => {
      if (typeof lastPage.nextCursor !== 'number') return undefined;

      return lastPage.nextCursor;
    },
    initialPageParam: 1,
  });
}

export default useMyFollowers;
