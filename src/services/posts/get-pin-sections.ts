import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PostConfig } from './config';

async function getPinSections() {
  const res = await client.get(PostConfig.getPinSection);

  if (res.data.success === false) {
    return [];
  }

  return res.data as {
    id: number;
    profile_id: number;
    section_name: string;
  }[];
}

function usePinSections() {
  return useQuery({
    queryKey: [QUERY_KEYS.getPinSections],
    queryFn: getPinSections
  });
}

export default usePinSections;
