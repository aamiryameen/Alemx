import React, { useEffect, useMemo } from 'react';
import {
  Image,
  Text,
  TouchableOpacity,
  TouchableOpacityProps,
  View
} from 'react-native';

import { useNavigation } from '@react-navigation/native';

import { isTablet } from 'lib/utils/is-tablet';
import { isVideo } from 'lib/utils/is-video';

import { StoryItemData } from 'services/stories/get-feed-stories';

import UserAvatar from 'components/avatar/user';

import Video from 'react-native-video';
import useRefetchStory from 'store/is-refetch-story';

interface HomeStoryCardProps extends TouchableOpacityProps {
  item: StoryItemData;
  profileIds: number[];
}

function HomeStoryCard({ item, profileIds }: HomeStoryCardProps) {
  const isTabletDevice = useMemo(() => isTablet(), []);
  const navigation = useNavigation();
  const { toggleIsRefetchStory } = useRefetchStory();

  const handleNavigateToStory = (id: string) => {
    if (id) {
      navigation.navigate('PreviewStory', {
        userId: id,
        profileIds: profileIds
      });
    }
    setTimeout(() => {
      toggleIsRefetchStory();
    }, 1000);
  };

  return (
    <TouchableOpacity
      className='w-full h-[224px] relative overflow-hidden rounded-xl border border-transparent'
      onPress={() => handleNavigateToStory(item?.profile?.user_id)}>
      <View className='flex-row items-center z-20 mt-3 mx-3'>
        <UserAvatar
          category={'GRAY'}
          className='w-8 h-8'
          source={{ uri: item?.profile?.profile_photo as string }}
        />
        <Text
          className='ml-2 font-[AristaProAlternate] text-[11px] font-semibold text-lm-primary'
          style={{ maxWidth: 65 }}
          numberOfLines={1}>
          {item?.profile?.nickname}
        </Text>
      </View>
      <View className='absolute top-0 left-0 right-0 bottom-0 bg-[#0000004D] z-10' />
      <View className='absolute w-full h-full'>
        {isVideo(item?.story_images[0]?.images?.image_url as string) ? (
          <Video
            source={{
              uri: item?.story_images[0]?.images?.image_url
                ? item?.story_images[0]?.images?.image_url
                : item?.shared_reel?.content_url
            }}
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
            source={{
              uri: item?.story_images[0]?.images?.image_url
                ? item?.story_images[0]?.images?.image_url
                : item?.shared_reel?.cover_url
            }}
            className='w-full h-full object-cover rounded'
          />
        )}
      </View>
    </TouchableOpacity>
  );
}

export default HomeStoryCard;
