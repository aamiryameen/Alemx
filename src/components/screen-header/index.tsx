import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import ArrowIcon from 'assets/svgs/arrow-left-sec.svg';
import { TouchableOpacity } from 'react-native';

interface Props {
  backIcon?: boolean;
  title: string;
  rightElement?: React.ReactNode;
  customHandle?: () => void;
  st?: string;
  textStyles?: string;
  textContainerStyles?: string;
  
}

function ScreenHeader({
  backIcon=true,
  title,
  rightElement,
  customHandle,
  st,
  textStyles,
  textContainerStyles = '' 
}: Props) {
  const navigation = useNavigation();

  function handleBack() {
    navigation.goBack();
  }

  return (
    <SafeAreaView
      edges={['top']}
      className={`flex-row items-center bg-primary-bg p-4 ${st || ''}`}>
      {backIcon && (
        <IconButton onPress={customHandle || handleBack}>
          <ArrowIcon />
        </IconButton>
      )}
      {/* <TouchableOpacity onPress={handleBack}> */}
      <TouchableOpacity 
        onPress={customHandle || handleBack}
        className={`flex-1 ${textContainerStyles}`}>
        <TextPrimary
          className={`text-[17px] font-int-regular ml-3 bottom-[1px] ${textStyles || ''}`}
          numberOfLines={1}
          ellipsizeMode='tail'>
          {title}
        </TextPrimary>
      </TouchableOpacity>
      {rightElement}
      {/* </TouchableOpacity> */}
    </SafeAreaView>
  );
}

export default ScreenHeader;
