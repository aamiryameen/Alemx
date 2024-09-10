import React, { useMemo } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  TouchableOpacityProps,
} from 'react-native';
import { Source } from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';

import Avatar from 'components/avatar';
import { isTablet } from 'lib/utils/is-tablet';
import StyledFastImage from 'components/styled/fast-image';


interface Props extends TouchableOpacityProps {
  count: number;
  source: Source;
}

function HomeStoryCard({ count, id, source }: Props) {
  const navigation = useNavigation();
  const isTabletDevice = useMemo(() => isTablet(), []);

  function handleStoryPress() {
    navigation.navigate('Stories', {
      id: Number(id),
      count,
    });
  }

  return (
    <TouchableOpacity
      onPress={handleStoryPress}
      className={`
        ${isTabletDevice ? 'h-[448px]' : 'h-[224px]'}
        w-full rounded-xl overflow-hidden relative
      `}
    >
      <StyledFastImage
        source={source}
        resizeMode='cover'
        className='w-full h-full'
      />
      <View
        className='absolute top-0 left-0 right-0 bottom-0 bg-[#0000004D]'
      />
      <View className='absolute top-2 left-2 flex-row items-center'>
        <Avatar
          className='w-[28px] h-[28px]'
          source={require('assets/images/logo-token.jpeg')}
        />
        <View className='ml-1.5'>
          <Text className='text-sm leading-4 font-int-medium text-lm-primary'>
            Alemx
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default HomeStoryCard;
