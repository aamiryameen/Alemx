import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import type { SearchUsersResponse } from 'types/services/user';


async function fetchUsers({ pageParam, searchValue }: { pageParam: number, searchValue: string }) {
  const res = await client.get(UserConfig.searchUsers, {
    params: {
      limit: SEARCH_USERS_LIMIT,
      keyword: searchValue || '',
      page: pageParam || 1,
    },
  });

  return res.data as SearchUsersResponse;
}

function useSearchUsers(searchValue: string) {
  return useInfiniteQuery({
    queryKey: [`${QUERY_KEYS.searchUsers}-${searchValue}`],
    queryFn: ({ pageParam }) => fetchUsers({ pageParam, searchValue }),
    getNextPageParam: ({ data }, _, lastPageParam) => {
      if (data.users.length < SEARCH_USERS_LIMIT) return undefined;

      return lastPageParam + 1;
    },
    initialPageParam: 1,
    enabled: !!searchValue,
  });
}

export default useSearchUsers;
