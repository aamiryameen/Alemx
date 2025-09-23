import { useInfiniteQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import type { SearchUsersResponse } from 'types/services/user';

async function fetchUsers({
  pageParam,
  searchValue
}: {
  pageParam: number;
  searchValue: string;
}) {
  try {
    console.log(">>>>++++api call")
    const res = await client.get(UserConfig.searchUsers, {
      params: {
        limit: SEARCH_USERS_LIMIT,
        keyword: searchValue || '',
        page: pageParam || 1
      }
    });
    if (!res || !res.data) {
      console.log('fetchUsers: No response or data');
      throw new Error('No response from server');
    }

    if (res.data.success === false) {
      console.log('fetchUsers: Server returned success: false');
      throw new Error(res.data.error || 'Server error');
    }

    if (!res.data.data) {
      console.log('fetchUsers: No data in response');
      throw new Error('No data received from server');
    }

    if (!Array.isArray(res.data.data.users)) {
      console.log('fetchUsers: Users is not an array', res.data.data.users);
      throw new Error('Invalid data format');
    }

    return res.data as SearchUsersResponse;
  } catch (error: any) {
    console.log('fetchUsers error:', error);

    if (error?.response) {
      const status = error.response.status;
      const message =
        error.response.data?.error ||
        error.response.data?.message ||
        'Server error';

      console.log(`fetchUsers: Server error ${status}:`, message);
      throw new Error(`Server error (${status}): ${message}`);
    } else if (error?.request) {
      console.log('fetchUsers: Network error:', error.message);
      throw new Error('Network error: Unable to connect to server');
    } else {
      console.log('fetchUsers: Other error:', error.message);
      throw error;
    }
  }
}

function useSearchUsers(searchValue: string) {
  return useInfiniteQuery({
    queryKey: [`${QUERY_KEYS.searchUsers}-${searchValue}`],
    queryFn: ({ pageParam }) => fetchUsers({ pageParam, searchValue }),
    getNextPageParam: ({ data }, _, lastPageParam) => {
      if (!data?.users || data.users.length < SEARCH_USERS_LIMIT)
        return undefined;
      return lastPageParam + 1;
    },
    initialPageParam: 1,
    enabled: true,
    retry: 2,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  });
}

export default useSearchUsers;
