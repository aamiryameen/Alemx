import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import { useAccount } from 'wagmi';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';

import { getAirdropRemainingTime } from 'lib/utils/airdrop';
import TextPrimary from 'components/typography/text-primary';
import useCheckAirdrop from 'services/wallet/use-check-airdrop';


function AttentionButton(props: TouchableOpacityProps) {
  const { address, status } = useAccount();
  const { data, refetch } = useCheckAirdrop();
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  function handleNavigateToWatch() {
    if (!address || status !== 'connected') {
      Toast.show({
        type: 'info',
        text1: 'Please connect your wallet first',
      });

      return;
    }

    refetch();

    if (!data?.data.airdrop_available) {
      const remanining_time = getAirdropRemainingTime(data?.data.remaining_time!);

      Toast.show({
        type: 'info',
        text1: `You already earned an airdrop`,
        text2: `Check again in ${remanining_time}`
      });

      return;
    }

    navigation.navigate('WatchAndEarn');
  }

  return (
    <TouchableOpacity
      onPress={handleNavigateToWatch}
      className='w-full h-11 items-center justify-center bg-red rounded-[60px]'
      {...props}
    >
      <TextPrimary>
        Watch - Earn
      </TextPrimary>
    </TouchableOpacity>
  );
}

export default AttentionButton;
