// import { useAccount } from 'wagmi';
import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import WalletConfig from 'services/wallet/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import type { AlemxSymbolType } from 'lib/constants/alemx-symbol';
import type { GetUserWalletBalanceRes } from 'types/services/wallet';


async function getWallet(asset_symbol: AlemxSymbolType) {
  const res = await client.get(WalletConfig.balance, {
    params: {
      asset_symbol,
    },
  });

  return res.data as GetUserWalletBalanceRes;
}

function useWalletBalance({ asset_symbol }: { asset_symbol: AlemxSymbolType }) {
  // const { address } = useAccount();

  return useQuery({
    queryKey: [`${QUERY_KEYS.walletBalance}-${'address'}`],
    queryFn: () => getWallet(asset_symbol),
  });
}

export default useWalletBalance;
