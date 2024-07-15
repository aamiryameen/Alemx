import React from 'react';
import { View } from 'react-native';
import { Source } from 'react-native-fast-image';

import Avatar from 'components/avatar';
import Caption from 'components/typography/caption';


interface Props {
  username: string;
  source: Source;
  message: string;
}

function MessengerWidgetItem({ username, source, message }: Props) {
  return (
    <View className='flex-row mb-5'>
      <Avatar
        source={source}
        className='w-6 h-6'
      />
      <View className='ml-2'>
        <Caption className='font-int-medium text-txt-dm-primary'>
          {username}
        </Caption>
        <Caption className='text-txt-dm-primary'>
          {message}
        </Caption>
      </View>
      {/* <View className='absolute top-0 left-0 bottom-0 right-0 overflow-hidden'>
        <StyledBlurView
          className='absolute top-0 left-0 bottom-0 right-0'
          blurType='light'
          blurAmount={3}
          reducedTransparencyFallbackColor={COLORS.primaryBg}
          overlayColor={"#00000000"} 
        />
      </View> */}
    </View>
  );
}

export default MessengerWidgetItem;
