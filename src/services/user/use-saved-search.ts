import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { SearchUsersResponse } from 'types/services/user';


async function getSavedSearchResults() {
  const res = await client.get(UserConfig.savedSearches);

  return res.data as SearchUsersResponse;
}

function useSavedSearchResults() {
  return useQuery({
    queryKey: [QUERY_KEYS.savedSearch],
    queryFn: getSavedSearchResults,
  });
}

export default useSavedSearchResults;
