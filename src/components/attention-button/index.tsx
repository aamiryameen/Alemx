import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';

// import { getAirdropRemainingTime } from 'lib/utils/airdrop';
import TextPrimary from 'components/typography/text-primary';
import useCheckAirdrop from 'services/wallet/use-check-airdrop';


function AttentionButton({ className, ...rest }: TouchableOpacityProps) {
  const { refetch } = useCheckAirdrop();
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  function handleNavigateToWatch() {
    // refetch().then(({ data }) => {
    //   if (!data?.data.airdrop_available) {
    //     // const remanining_time = getAirdropRemainingTime(data?.data.remaining_time!);
  
    //     Toast.show({
    //       type: 'info',
    //       text1: `Stay tuned`,
    //       text2: `Your paid attention will be available again tomorrow`,
    //     });
  
    //     return;
    //   }
      
    // });
    navigation.navigate('WatchAndEarn');
  }

  return (
    <TouchableOpacity
      onPress={handleNavigateToWatch}
      className={`w-full h-10 items-center justify-center bg-primary rounded-lg`}
      {...rest}
    >
      <TextPrimary>
        W&E
      </TextPrimary>
    </TouchableOpacity>
  );
}

export default AttentionButton;
