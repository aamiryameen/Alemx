import { useAccount } from 'wagmi';
import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { ALEMX_SYMBOL } from 'lib/constants/alemx-symbol';
import type { GetUserWalletBalanceRes } from 'types/services/wallet';


async function getWallet() {
  const res = await client.get(WalletConfig.balance, {
    params: {
      asset_symbol: ALEMX_SYMBOL,
    },
  });

  return res.data as GetUserWalletBalanceRes;
}

function useWalletBalance(address?: string) {
  const { isConnected } = useAccount();

  return useQuery({
    queryKey: [`${QUERY_KEYS.walletBalance}-${address}`],
    queryFn: getWallet,
    enabled: isConnected,
  });
}

export default useWalletBalance;
