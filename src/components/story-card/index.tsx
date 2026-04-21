import React from 'react';

import { Image, Text, TouchableOpacity, View } from 'react-native';
import Video from 'react-native-video';

import { useNavigation } from '@react-navigation/native';

import IconButton from 'components/icon-button';

import { StoriesData, StoryMusic } from 'navigation/screens/add-story';

import { getDateInfoToStory } from 'lib/utils/date';
import { isVideo } from 'lib/utils/is-video';

import PointsIcon from 'assets/svgs/points-shadow.svg';
import PenIcon from 'assets/svgs/pen.svg';
import LockIcon from 'assets/svgs/lock.svg';
import TrashIcon from 'assets/svgs/trash.svg';

interface StoryCardProps {
  item: {
    music: StoryMusic | null;
    story: StoriesData;
  };
  isSaved?: boolean;
  handleClickStory: (value: {
    music: StoryMusic | null;
    story: StoriesData;
  }) => void;
  handleOpenMenu: (value: string) => void;
  handleClickDelete: (value: string) => void;
  activeStoryMenu: string;
}

const StoryCard = ({
  item,
  isSaved = false,
  handleClickStory,
  handleOpenMenu,
  activeStoryMenu,
  handleClickDelete
}: StoryCardProps) => {
  const navigation = useNavigation();
  const { day, month } = getDateInfoToStory(item.story.date);

  const handleNavigateToBlockAccessStory = (storyId: string) => {
    if (storyId) {
      navigation.navigate('BlockAccessStory', { storyId });
    }
  };

  const firstContent = item.story?.content?.[0];
  const contentUri = firstContent?.content.uri || '';
  const storyId = item.story?.id || '';

  return (
    <TouchableOpacity
      className='relative p-1 h-[200px]'
      onPress={() => handleClickStory(item)}>
      {contentUri && !isVideo(contentUri) && (
        <Image
          source={{ uri: contentUri }}
          className='w-full h-full object-cover rounded'
        />
      )}

      {isVideo(contentUri) && (
        <View className='h-full w-full rounded overflow-hidden'>
          <Video
            source={{
              uri: contentUri
            }}
            resizeMode='cover'
            repeat
            controls={false}
            className='w-full h-full'
            volume={1}
            onError={e => console.log('VIDEO ERROR', e)}
            onLoad={meta => console.log('VIDEO LOADED', meta)}
          />
        </View>
      )}
      {!isSaved ? (
        <>
          {activeStoryMenu === storyId ? (
            <View
              className='absolute right-2 top-[14px] flex-col'
              style={{ rowGap: 4 }}>
              <IconButton
                className='rounded-full bg-red-4 w-6 h-6 items-center justify-center'
                onPress={() => handleNavigateToBlockAccessStory(storyId)}>
                <LockIcon color='white' width={12} height={12} />
              </IconButton>
              <IconButton
                className='rounded-full bg-gray-10 w-6 h-6 items-center justify-center'
                onPress={() => handleClickDelete(storyId)}>
                <TrashIcon color='white' width={16} height={16} />
              </IconButton>
            </View>
          ) : (
            <IconButton
              className='absolute right-2 top-[14px]'
              onPress={() => handleOpenMenu(storyId)}>
              <PointsIcon />
            </IconButton>
          )}
        </>
      ) : (
        <IconButton
          className='absolute right-2 top-[14px] rounded-full bg-gray-10 w-6 h-6 items-center justify-center'
          onPress={() => handleClickDelete(storyId)}>
          <TrashIcon color='white' width={16} height={16} />
        </IconButton>
      )}
      <View className='absolute left-3 top-3 h-[42px] w-[39px] rounded bg-gray-11 items-center border border-lm-primary'>
        <Text className='font-inter text-base font-semibold'>{day}</Text>
        <Text className='font-inter text-xs font-normal'>{month}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default StoryCard;
