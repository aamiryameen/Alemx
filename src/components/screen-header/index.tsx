import React from 'react';
import {useNavigation} from '@react-navigation/native';
import {SafeAreaView} from 'react-native-safe-area-context';

import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import ArrowIcon from 'assets/svgs/arrow-left-sec.svg';

interface Props {
  title: string;
  rightElement?: React.ReactNode;
  customHandle?: () => void;
}

function ScreenHeader({title, rightElement, customHandle}: Props) {
  const navigation = useNavigation();

  function handleBack() {
    navigation.goBack();
  }

  return (
    <SafeAreaView
      edges={['top']}
      className="flex-row items-center bg-primary-bg p-4">
      <IconButton onPress={customHandle ? customHandle : handleBack}>
        <ArrowIcon />
      </IconButton>
      <TextPrimary className="flex-1 text-xl font-int-regular ml-3 bottom-[1px]">
        {title}
      </TextPrimary>
      {rightElement}
    </SafeAreaView>
  );
}

export default ScreenHeader;
