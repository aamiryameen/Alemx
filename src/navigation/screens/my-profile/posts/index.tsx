import React, { useCallback } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Source } from 'react-native-fast-image';
import StyledFastImage from 'components/styled/fast-image';


type MPOST = {
  id: string;
  source: Source;
};

const POSTS: MPOST[] = [
  {
    id: '0',
    source: require('../../../../../assets/images/post1.png'),
  },
  {
    id: '1',
    source: require('../../../../../assets/images/post2.png'),
  },
  {
    id: '2',
    source: require('../../../../../assets/images/post3.png'),
  },
];

function MyProfilePosts() {
  const renderItem = useCallback(({ item, index }: { item: MPOST, index: number }) => (
    <StyledFastImage
      source={item.source}
      className={`w-full h-[120px] overflow-hidden rounded-[20px] mx-1 flex-1`}
    />
  ),[]);

  return (
    <View className='flex-1 min-w-[2px] min-h-[2px] px-1'>
      <FlashList
        data={POSTS}
        numColumns={3}
        renderItem={renderItem}
        bounces={false}
        estimatedItemSize={120}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

export default MyProfilePosts;
