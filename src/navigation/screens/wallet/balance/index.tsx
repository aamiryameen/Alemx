import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { useAccount } from 'wagmi';
import Toast from 'react-native-toast-message';
import { useMMKVBoolean } from 'react-native-mmkv';
import { useWeb3Modal } from '@web3modal/wagmi-react-native';

import {
  ALEMX_SYMBOL,
  ALEMX_POINT_SYMBOL,
} from 'lib/constants/alemx-symbol';
import Button from 'components/button';
import { showErrorToast } from 'lib/utils/toast';
import { StorageConfig } from 'lib/config/storage';
import LoadingModal from 'components/modals/loading';
import LoadingIndicator from 'components/loading-indicator';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import useSaveWalletAddress from 'services/wallet/use-save-address';


function WalletBalance() {
  const { open } = useWeb3Modal();
  const { address, isConnected, isDisconnected } = useAccount();
  const { data, isLoading } = useWalletBalance({
    address,
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const { mutate: saveWallet, isPending } = useSaveWalletAddress();
  const [balanceSaved, setBalanceSaved] = useMMKVBoolean(StorageConfig.balanceSaved);

  const balanceData = data?.data?.[0];
  const balance = balanceData?.funding_balance?.available_balance ?? 0;
  const symbol = balanceData?.asset_symbol ?? ALEMX_POINT_SYMBOL;

  useEffect(() => {
    if (isDisconnected && balanceSaved) {
      setBalanceSaved(false);
    }
  }, [balanceSaved, isDisconnected]);

  useEffect(() => {
    if (address && isConnected && !balanceSaved) {
      saveWallet({
        address,
        asset_symbol: ALEMX_SYMBOL,
      }, {
        onSuccess: () => {
          setBalanceSaved(true);
          Toast.show({
            type: 'success',
            text1: 'Wallet successfully saved',
          });
        },
        onError: (err) => {
          // @ts-ignore
          const errorMessage = err?.response?.data?.error;

          showErrorToast(errorMessage ?? 'Can not save wallet right now');
        },
      });
    }
  }, [address, isConnected, balanceSaved]);

  return (
    <View className='items-center mt-5 mr-5'>
      {isPending && <LoadingModal />}
      {isLoading && (
        <View className='items-center justify-center w-[200px] h-[60px]'>
          <LoadingIndicator />
        </View>
      )}
      {balanceData && !isLoading && (
        <>
          <Text className='text-[52px] leading-[60px] font-sf-medium text-txt-dm-primary'>
            {balance} {symbol}
          </Text>
        </>
      )}
      {isConnected && !isLoading && (
        <Button
          onPress={() => open()}
          className='max-h-[52px] mt-3'
        >
          Show wallet
        </Button>
      )}
      {!isLoading && !isConnected && (
        <Button
          variant='primary'
          onPress={() => open()}
          className='max-h-[52px] mt-3'
        >
          Connect your wallet
        </Button>
      )}
      {/* <View className='flex-row items-center mt-2.5'>
        <PriceUpIcon />
        <TextPrimary className='text-secondary ml-2'>
          $27.42 • 0.56%
        </TextPrimary>
        <TouchableOpacity className='flex-row items-center bg-dm-primary px-2.5 py-1.5 ml-3 rounded-[20px]'>
          <Caption className='font-sf-medium mr-1.5'>
            24H
          </Caption>
          <ArrowDownIcon
            width={12}
            height={12}
            fill={COLORS.gray50}
          />
        </TouchableOpacity>
      </View> */}
    </View>
  );
}

export default WalletBalance;
