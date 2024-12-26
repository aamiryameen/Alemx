import {useQuery} from '@tanstack/react-query';

import client from 'lib/utils/client';
import {UserConfig} from 'services/user/config';
import {QUERY_KEYS} from 'lib/constants/query-keys';
import type {ReferredUsersResponse} from 'types/services/user';

async function getReferredUsers() {
  const res = await client.get(UserConfig.referredUsers);

  return res.data as ReferredUsersResponse;
}

function useReferredUsers() {
  return useQuery({
    queryKey: [QUERY_KEYS.referredUsers],
    queryFn: getReferredUsers,
  });
}

export default useReferredUsers;
