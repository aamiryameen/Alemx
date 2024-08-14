import React from 'react';
import { Text, View, TouchableOpacity } from 'react-native';
import { Source } from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';

import Avatar from 'components/avatar';
import StyledFastImage from 'components/styled/fast-image';


interface Props {
  id: number;
  count: number;
  source: Source;
}

function HomeStoryCard({ count, id, source }: Props) {
  const navigation = useNavigation();

  function handleStoryPress() {
    navigation.navigate('Stories', {
      id,
      count,
    });
  }

  return (
    <TouchableOpacity
      onPress={handleStoryPress}
      className='h-[224px] w-[114px] rounded-xl overflow-hidden relative'
    >
      <StyledFastImage
        source={source}
        className='w-full h-full aspect-square'
      />
      <View className='absolute top-3 left-3 flex-row items-center'>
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
