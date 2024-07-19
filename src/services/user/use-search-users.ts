import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { SearchUsersResponse } from 'types/services/user';


async function fetchUsers({ pageParam, searchValue }: { pageParam: number, searchValue: string }) {
  const limit = 10;

  const res = await client.get(UserConfig.searchUsers, {
    params: {
      limit,
      keyword: searchValue ?? '',
      last_key: pageParam ?? '',
    },
  });

  return res.data as SearchUsersResponse;
}

function useSearchUsers(searchValue: string) {
  return useInfiniteQuery({
    queryKey: [`${QUERY_KEYS.searchUsers}-${searchValue}`],
    queryFn: ({ pageParam }) => fetchUsers({ pageParam, searchValue }),
    getNextPageParam: ({ data }, _, lastPageParam) => {
      if (!data.last_key) return undefined;

      return lastPageParam + 1;
    },
    initialPageParam: 0,
    enabled: !!searchValue,
  });
}

export default useSearchUsers;
