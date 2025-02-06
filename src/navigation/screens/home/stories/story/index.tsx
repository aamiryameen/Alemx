import React, { useMemo } from 'react';
import {
  Image,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  View
} from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { isTablet } from 'lib/utils/is-tablet';
import { StoryItemData } from 'services/stories/get-feed-stories';

import UserAvatar from 'components/avatar/user';
import Video from 'react-native-video';

interface HomeStoryCardProps extends TouchableOpacityProps {
  item: StoryItemData;
  profileIds: number[];
}

function HomeStoryCard({ item, profileIds }: HomeStoryCardProps) {
  const isTabletDevice = useMemo(() => isTablet(), []);
  const navigation = useNavigation();

  const handleNavigateToStory = () => {
    navigation.navigate('PreviewStory', {
      userId: item?.profile?.id,
      profileIds: profileIds
    });
  };

  const isVideo = (item: string) => {
    const isVideoExtension = item
      ? ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv'].some(ext =>
          item.endsWith(ext)
        )
      : false;

    return isVideoExtension;
  };

  return (
    <TouchableOpacity
      className={`
        ${isTabletDevice ? 'h-[448px]' : 'h-[224px]'}
        w-full rounded-xl overflow-hidden relative
      `}
      onPress={() => handleNavigateToStory()}>
      {isVideo(item?.story_images[0]?.images?.image_url as string) ? (
        <Video
          source={{ uri: item?.story_images[0]?.images?.image_url }}
          style={{
            width: '100%',
            height: '100%'
          }}
          resizeMode='cover'
          repeat
          paused
          controls={false}
          className='rounded-2xl overflow-hidden'
          volume={0}
        />
      ) : (
        <Image
          source={{ uri: item?.story_images[0]?.images?.image_url }}
          className='w-full h-full object-cover rounded'
        />
      )}

      <View className='absolute top-0 left-0 right-0 bottom-0 bg-[#0000004D]' />
      <View className='absolute top-2 left-2 flex-row items-center'>
        <UserAvatar
          category={'GRAY'}
          className='w-8 h-8'
          source={{ uri: item?.profile?.profile_photo as string }}
        />
        <View className='ml-1.5'>
          <Text className='font-[AristaProAlternate] text-[11px] font-semibold text-lm-primary'>
            {item?.profile?.username?.split(' ')[0]}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default HomeStoryCard;
