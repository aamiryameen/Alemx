import React from 'react';
import { View } from 'react-native';
import StyledFastImage from 'components/styled/fast-image';
import TextSecondary from 'components/typography/text-secondary';


interface Props {
  imageUrl: string | undefined;
}

function ProfilePosts({ imageUrl }: Props) {
  // const renderItem = useCallback(({ item }: { item: MPOST }) => (
  //   <StyledFastImage
  //     source={item.source}
  //     className={`w-full h-[120px] overflow-hidden rounded-[20px] mx-1 flex-1`}
  //   />
  // ),[]);

  return (
    <View className='px-5'>
      {!!imageUrl && (
        <StyledFastImage
          source={{ uri: imageUrl }}
          className='w-1/3 h-[120px] rounded-[4px] overflow-hidden'
        />
      )}
      {!imageUrl && (
        <TextSecondary className='text-center'>
          No results found
        </TextSecondary>
      )}
    </View>
  );
}

export default ProfilePosts;
