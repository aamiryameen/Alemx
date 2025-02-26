import React from 'react';
import { View } from 'react-native';

import Caption from 'components/typography/caption';
import { getDateForSectionHeader } from 'lib/utils/date';


interface Props {
  date: string;
}

function MessageDateDivider({ date }: Props) {
  const day = getDateForSectionHeader(date);

  return (
    <View className='flex-row justify-center my-5'>
      <Caption className='text-white text-center'>
        {day === 'today' ? 'Today' : day === 'yesterday' ? 'Yesterday' : day}
      </Caption>
    </View>
  );
}

export default MessageDateDivider;
