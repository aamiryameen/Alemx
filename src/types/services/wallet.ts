import type { EarnedAlem } from 'types/base/EarnedAlem';
import type { ListResult } from 'types/common/ListResult';
import type { AlemxSymbolType } from 'lib/constants/alemx-symbol';
import type { BaseApiResponse } from 'types/common/BaseApiResponse';

export type SaveWalletReqBody = {
  asset_symbol: AlemxSymbolType;
  address: string;
};

type WalletData = {
  id: string;
  asset_symbol: string;
  funding_balance: {
    available_balance: number;
  };
  trading_balance: {
    available_balance: number;
  };
};

export type GetUserWalletBalanceRes = {
  data: WalletData[];
  success: boolean;
};

export type CheckAirdropResponse = {
  data: {
    airdrop_available: boolean;
    remaining_time: number;
  },
  success: boolean;
};

export type GetWalletBalanceReqParams = {
  address?: string;
  asset_symbol: AlemxSymbolType;
};

export type GetTransactionsReqParams = {
  limit: number;
  start_date: string;
  end_date: string;
  tx_type: 'DEPOSIT' | 'WITHDRAW' | 'EARN_POINTS',
  last_key: string;
};

export type WithdrawReqParams = {
  asset_symbol: AlemxSymbolType;
  wallet_address: string;
  amount: number;
};

export type GetTransactionsResponse = BaseApiResponse<ListResult<EarnedAlem>>;
