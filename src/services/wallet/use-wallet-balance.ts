import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { GetUserWalletBalanceRes } from 'types/services/wallet';


async function getWallet() {
  const res = await client.get(WalletConfig.balance, {
    params: {
      asset_symbol: 'ALMX',
    },
  });

  return res.data as GetUserWalletBalanceRes;
}

function useWalletBalance() {
  return useQuery({
    queryKey: [QUERY_KEYS.walletBalance],
    queryFn: getWallet,
  });
}

export default useWalletBalance;
