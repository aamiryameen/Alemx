import type { AlemxSymbolType } from 'lib/constants/alemx-symbol';
import type { TransactionType } from 'types/base/TransactionType';

export type EarnedAlem = {
  amount: number;
  asset_symbol: AlemxSymbolType;
  created: number;
  updated: number;
  tx_id: string,
  tx_status: string,
  tx_type: TransactionType;
};
