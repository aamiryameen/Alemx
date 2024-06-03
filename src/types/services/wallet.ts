export type SaveWalletReqBody = {
  asset_symbol: string;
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
