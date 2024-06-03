import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import PlusIcon from '../../../assets/svgs/plus-tab.svg';
import type { RootStackScreenProps } from 'types/navigation';


function TabActionButton() {
  const navigation = useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  function handlePress() {
    navigation.navigate('AddPost');
  }

  return (
    <TouchableOpacity
      onPress={handlePress}
      className='w-[52px] h-[42px] bottom-[3px] bg-dm-tertiary rounded-[32px] items-center justify-center ios:top-3'
    >
      <PlusIcon />
    </TouchableOpacity>
  );
}

export default TabActionButton;
