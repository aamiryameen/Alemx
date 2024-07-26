import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import ArrowIcon from 'assets/svgs/arrow-left-sec.svg';


interface Props {
  title: string;
  rightElement?: React.ReactNode;
}

function ScreenHeader({ title, rightElement }: Props) {
  const navigation = useNavigation();

  function handleBack() {
    navigation.goBack();
  }

  return (
    <View className='flex-row items-center px-4 py-5'>
      <IconButton onPress={handleBack}>
        <ArrowIcon />
      </IconButton>
      <TextPrimary className='flex-1 text-2xl font-int-regular ml-3'>
        {title}
      </TextPrimary>
      {rightElement}
    </View>
  );
}

export default ScreenHeader;
