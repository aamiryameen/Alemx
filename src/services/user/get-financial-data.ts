import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { UserConfig } from 'services/user/config';

export interface BalancesByAsset {
  assetExternalId: string
  assetId: number
  decimals: number
  balance: string
  assetName: string
  assetSymbol: string
  balanceUsd: string
  icon?: string
}

export interface UnifiedBalanceResponse {
  totalBalanceUsd: number
  balancesByAsset: Record<string, BalancesByAsset>
}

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

async function getUnifiedBalanceData(): Promise<UnifiedBalanceResponse> {
  const url = UserConfig.unifiedBalance; 
  const res = await client.get<UnifiedBalanceResponse>(url);
  console.log("res>>>>>>>>>><><>",res.data.balancesByAsset)
  return res.data;
}

function useGetFinancialData(userUuid?: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.getFinancialData, userUuid],
    queryFn: () => getFinancialData(userUuid),
    enabled: true, // Always enabled, userUuid is optional
  });
}

function useGetUnifiedBalance(enabled: boolean) {
  return useQuery({
    queryKey: [QUERY_KEYS.getUnifiedBalance],
    queryFn: getUnifiedBalanceData,
    enabled, 
  });
}

export default getFinancialData;
export { useGetFinancialData, useGetUnifiedBalance };
