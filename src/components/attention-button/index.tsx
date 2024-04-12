import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { RootStackScreenProps } from 'types/navigation';

import TextPrimary from 'components/typography/text-primary';


function AttentionButton(props: TouchableOpacityProps) {
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  function handleNavigateToWatch() {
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
