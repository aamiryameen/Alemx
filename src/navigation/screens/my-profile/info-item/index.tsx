import React from 'react';
import { View } from 'react-native';

import Caption from 'components/typography/caption';
import Headline from 'components/typography/headline';


interface Props {
  info: string;
  title: string;
}

function MyProfileInfoItem({ info, title }: Props) {
  return (
    <View className='flex-1 items-center'>
      <Headline variant='semibold' className='mb-1'>
        {info}
      </Headline>
      <Caption>
        {title}
      </Caption>
    </View>
  );
}

export default MyProfileInfoItem;
