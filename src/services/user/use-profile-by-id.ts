import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { GetPublicProfileResponse } from 'types/services/user';


async function getProfileById(id: string) {
  const res = await client.get(`${UserConfig.profile}/${id}`);
  const { data } = res.data as GetPublicProfileResponse;

  return data;
}

function useProfileById(id: string) {
  return useQuery({
    queryKey: [`${QUERY_KEYS.profileById}-${id}`],
    queryFn: () => getProfileById(id),
  });
}

export default useProfileById;
