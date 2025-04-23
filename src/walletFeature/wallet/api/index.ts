import { TransactionType } from '@app/walletFeature/wallet/screens/Wallet/constants';
import {
  AppAssetsDto,
  AppCreateWalletParams,
  AppFeeDto,
  AppMaxAmountDto,
  AppMaxAmountTransferParams,
  AppMaxAmountWithdrawParams,
  AppTransferParams,
  AppUsersDto,
  AppUserUnifiedBalanceDto,
  AppUserWalletsDto,
  AppWithdrawParams,
  PaginationParams,
  PlatformFeeDto,
  PlatformFeeParams,
  TransactionPaginationParams,
  TransferFeeParams,
  TransferTransactionDto,
  UnifiedBalanceByNetworkDto,
  UserInfoDto
} from '@app/walletFeature/wallet/redux/types';
import client from '@app/lib/utils/client/index';

export const getUserWalletsApi = async () => {
  const response = await client.get<AppUserWalletsDto[]>('user/wallets');
  return response.data;
};

export const getDepositWalletsApi = async () => {
  const response = await client.get<AppUserWalletsDto[]>(
    'user/deposit-wallets'
  );
  return response.data;
};

export const createUserWalletApi = async ({
  assetsIds
}: AppCreateWalletParams) => {
  const response = await client.post<AppCreateWalletParams>('/user/wallets', {
    assetsIds
  });
  return response.data;
};

export const getUserUnifiedBalanceApi = async () => {
  const response = await client.get<AppUserUnifiedBalanceDto>(
    'user/unified-balance'
  );
  return response.data;
};

export const getTransactionFeeApi = async (params: AppWithdrawParams) => {
  const response = await client.post<AppFeeDto>(
    'transaction/withdrawal/estimate-fee',
    params
  );
  return response.data;
};

export const getValidateAmountApi = async (
  params: AppWithdrawParams
): Promise<void> => {
  const response = await client.post<void>(
    'transaction/withdrawal/validate-amount',
    params
  );
  return response.data;
};

export const createWithdrawApi = async (params: AppWithdrawParams) => {
  const response = await client.post<void>('user/make-withdraw', params);
  return response.data;
};

export const createTransferApi = async (params: AppTransferParams) => {
  const response = await client.post<void>('user/make-transfer', params);
  return response.data;
};

export const getAssetsApi = async (params: PaginationParams) => {
  const response = await client.get<AppAssetsDto>('/assets', { params });
  return response.data;
};

export const getUsersApi = async (params: PaginationParams) => {
  const response = await client.get<AppUsersDto>('/users/all', { params });
  return response.data;
};

export const getTransactionsApi = async (
  params: TransactionPaginationParams & { transaction_type: TransactionType }
) => {
  const response = await client.get<TransferTransactionDto>(
    '/user/transactions',
    {
      params
    }
  );
  return response.data;
};

export const getUserinfoApi = async (): Promise<UserInfoDto> => {
  const response = await client.get<UserInfoDto>('auth/me');
  return response.data;
};

export const getPlatformFeeApi = async (params: PlatformFeeParams) => {
  const response = await client.post<PlatformFeeDto>(
    'transaction/platform-fee',
    undefined,
    { params }
  );
  return response.data;
};

export const getTransferFeeApi = async (params: TransferFeeParams) => {
  const response = await client.post<AppFeeDto>(
    'transaction/transfer/estimate-fee',
    params
  );
  return response.data;
};

export const getTransactionMaxAmountApi = async (
  params: AppMaxAmountWithdrawParams | AppMaxAmountTransferParams
) => {
  const response = await client.post<AppMaxAmountDto>(
    'transaction/max-amount',
    params
  );
  return response.data;
};

export const getUnifiedBalanceByNetworkApi = async () => {
  const response = await client.get<UnifiedBalanceByNetworkDto[]>(
    'balance/unified-asset-balance-by-networks'
  );
  return response.data;
};
