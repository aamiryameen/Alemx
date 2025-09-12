import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { UserConfig } from 'services/user/config';

async function getFinancialData(userUuid?: string) {
  const url = userUuid 
    ? `${UserConfig.getUserBalance}?user_uuid=${userUuid}`
    : UserConfig.getUserBalance;
    
  const res = await client.get(url);

  if (res.data.success === false) {
    return {
      user_id: '',
      username: null,
      balance_usd: '0',
      monthly_earning: null,
      all_time_profit: null
    };
  }
  return res.data.data as {
    user_id: string;
    username: string | null;
    balance_usd: string;
    monthly_earning: string | null;
    all_time_profit: string | null;
  };
}

function useGetFinancialData(userUuid?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.getFinancialData, userUuid],
    queryFn: () => getFinancialData(userUuid),
    enabled: true, // Always enabled, userUuid is optional
  });
}

export default getFinancialData;
export { useGetFinancialData };
