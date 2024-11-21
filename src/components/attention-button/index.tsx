import React, { useState } from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';

import TextPrimary from 'components/typography/text-primary';
import useCheckWlAvailability from 'services/watch-and-learn/use-check-availability';


function AttentionButton({ className, ...rest }: TouchableOpacityProps) {
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const { refetch } = useCheckWlAvailability();
  const [isChecking, setIsChecking] = useState(false);

  function handleNavigateToWatch() {
    setIsChecking(true);

    refetch()
      .then(({ data }) => {
        if (!data?.data?.is_available) {
          Toast.show({
            type: 'info',
            text1: `Stay tuned`,
            text2: `New information will be available tomorrow.`,
          });
  
          return;
        }

        navigation.navigate('WatchAndEarn');
      })
      .finally(() => setIsChecking(false));
  }

  return (
    <TouchableOpacity
      onPress={handleNavigateToWatch}
      disabled={isChecking}
      className={`w-full h-10 items-center justify-center bg-primary rounded-lg ${isChecking ? 'opacity-40': 'opacity-100'}`}
      {...rest}
    >
      <TextPrimary>
        Watch & Learn
      </TextPrimary>
    </TouchableOpacity>
  );
}

export default AttentionButton;
