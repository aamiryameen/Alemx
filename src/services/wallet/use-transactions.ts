import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';


async function fetchTransactions() {
  const res = await client.get(WalletConfig.transactions);

  return res.data;
}

function useTransactions() {
  return useQuery({
    queryKey: [QUERY_KEYS.transactions],
    queryFn: fetchTransactions,
  });
}

export default useTransactions;
