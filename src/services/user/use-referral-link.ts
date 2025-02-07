import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';


async function fetchReferral() {
  const res = await client.get(UserConfig.referralLink);

  return res.data;
}

function useMyReferralLink() {
  return useQuery({
    queryKey: [QUERY_KEYS.myReferralLink],
    queryFn: fetchReferral,
  });
}

export default useMyReferralLink;
