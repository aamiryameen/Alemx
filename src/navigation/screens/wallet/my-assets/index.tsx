import React, { useCallback, useEffect } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { useAccount } from 'wagmi';
import Toast from 'react-native-toast-message';
import { FlashList } from '@shopify/flash-list';
import { Source } from 'react-native-fast-image';
import { useMMKVBoolean } from 'react-native-mmkv';
import { lineDataItem } from 'react-native-gifted-charts';
import { useWeb3Modal } from '@web3modal/wagmi-react-native';

import MyAssetCard from './asset-card';
import useWalletStore from 'store/wallet';
import IconButton from 'components/icon-button';
import { showErrorToast } from 'lib/utils/toast';
import { StorageConfig } from 'lib/config/secure';
import Headline from 'components/typography/headline';
import TextPrimary from 'components/typography/text-primary';
import useSaveWalletAddress from 'services/wallet/use-save-address';
import PlusIcon from '../../../../../assets/svgs/plus.svg';
import ArrowRightIcon from '../../../../../assets/svgs/arrow-right.svg';


export type AssetType = {
  id: string;
  name: string;
  shortName: string;
  value: string;
  currency: string,
  priceChange: {
    type: string,
    value: string;
    percentage: number,
  },
  imageUrl: Source;
  chartData: lineDataItem[],
}

const DATA = [
  {
    id: '0',
    name: 'Bitcoin',
    shortName: 'BTC',
    value: '66,424.69',
    currency: '$',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 1.11,
    },
    imageUrl: require('../../../../../assets/images/bitcoin.png'),
    chartData: [
    { value: 0 },
    { value: 20 },
    { value: 18 },
    { value: 40 },
    { value: 36 },
    { value: 60 },
    { value: 54 },
    { value: 85 },
    ],
  },
  {
    id: '1',
    name: 'Ethereum',
    shortName: 'ETH',
    value: '3,176.36',
    currency: '$',
    priceChange: {
      type: 'up',
      value: '27.42',
      percentage: 0.99,
    },
    imageUrl: require('../../../../../assets/images/eth.png'),
    chartData: [
    { value: 0 },
    { value: 20 },
    { value: 18 },
    { value: 40 },
    { value: 36 },
    { value: 60 },
    { value: 54 },
    { value: 85 },
    ],
  },
];

function MyWalletAssets() {
  const { open } = useWeb3Modal();
  const { mutate: saveWallet } = useSaveWalletAddress();
  const { address, status, isDisconnected } = useAccount();
  const setWalletConnection = useWalletStore(state => state.setWalletConnection);
  const [balanceSaved, setBalanceSaved] = useMMKVBoolean(StorageConfig.balanceSaved);

  const renderAsset = useCallback(({ item }: { item: AssetType }) => {
    return <MyAssetCard asset={item} />
  }, []);

  useEffect(() => {
    if (isDisconnected && balanceSaved) {
      setBalanceSaved(false);
      setWalletConnection(false);
    }
  }, [balanceSaved, isDisconnected]);

  useEffect(() => {
    if (address && status === 'connected' && !balanceSaved) {
      saveWallet({
        address,
        asset_symbol: 'ALMX',
      }, {
        onSuccess: () => {
          setBalanceSaved(true);
          setWalletConnection(true);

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
  }, [address, status, balanceSaved]);

  return (
    <>
      <View className='flex-row items-center justify-between mb-3 mt-5 pr-5'>
        <Headline>
          My Assets
        </Headline>
        <TouchableOpacity className='flex-row items-center'>
          <TextPrimary className='mr-1'>
            View all
          </TextPrimary>
          <ArrowRightIcon />
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        <IconButton className='w-14 h-[176px] bg-dm-primary mr-3' onPress={() => open()}>
          <View className='w-8 h-8 items-center justify-center bg-dm-tertiary rounded-full'>
            <PlusIcon />
          </View>
        </IconButton>
        <View className='flex-1 min-w-[2px] min-h-[2px]'>
          <FlashList
            data={DATA}
            renderItem={renderAsset}
            estimatedItemSize={176}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </ScrollView>
    </>
  );
}

export default MyWalletAssets;
