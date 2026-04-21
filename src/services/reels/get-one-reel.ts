import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { ReelsConfig } from './config';
import { OneReelData } from 'types/services/reels';

async function getViewReel(reelId: string) {
  const res = await client.get(`${ReelsConfig.getOneReel}${reelId}`);

  console.log('res: ' + JSON.stringify(res, null, 2));

  if (res.data.success === false) {
    return undefined;
  }

  return res.data as OneReelData;
}

function useGetViewReel(reelId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.customLink],
    queryFn: () => getViewReel(reelId)
  });
}

export async function getOneReel(reelId: string) {
  const res = await client.get(`${ReelsConfig.getOneReel}${reelId}`);

  return res.data as OneReelData;
}

export default useGetViewReel;
