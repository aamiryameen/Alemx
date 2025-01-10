import IconButton from 'components/icon-button';
import React, { useState } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { MyStoriesData } from 'navigation/screens/my-stories';

import PointsIcon from 'assets/svgs/points-shadow.svg';
import PenIcon from 'assets/svgs/pen.svg';
import LockIcon from 'assets/svgs/lock.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import { useNavigation } from '@react-navigation/native';
import { StoriesData } from 'navigation/screens/add-story';

const StoryCard = ({
  item,
  isSaved = false,
  handleClickStory,
}: {
  item: StoriesData;
  isSaved?: boolean;
  handleClickStory: (value: string) => void;
}) => {
  const [isClickBtn, setIsClickBtn] = useState<boolean>(false);
  const navigation = useNavigation();
  const { day, month } = getDateInfo();

  const handleNavigateToBlockAccessStory = (storyId: string) => {
    //@ts-ignore
    navigation.navigate('BlockAccessStory', { storyId });
  };

  function getDateInfo() {
    const day = item.date.getDate();

    const month = item.date
      .toLocaleString('en-US', { month: 'short' })
      .toUpperCase();

    return { day, month };
  }

  return (
    <TouchableOpacity
      className="relative w-1/3 p-1 h-[200px]"
      onPress={() => handleClickStory(item.id)}>
      <Image
        source={{ uri: item.content.path }}
        className="w-full h-full object-cover rounded"
      />
      {!isSaved ? (
        <>
          {isClickBtn ? (
            <View
              className="absolute right-2 top-[14px] flex-col"
              style={{ rowGap: 4 }}>
              <IconButton className="rounded-full bg-gray-10 w-6 h-6 items-center justify-center">
                <PenIcon color="white" width={18} height={18} />
              </IconButton>
              <IconButton
                className="rounded-full bg-red-4 w-6 h-6 items-center justify-center"
                onPress={() => handleNavigateToBlockAccessStory(item.id)}>
                <LockIcon color="white" width={12} height={12} />
              </IconButton>
              <IconButton className="rounded-full bg-gray-10 w-6 h-6 items-center justify-center">
                <TrashIcon color="white" width={16} height={16} />
              </IconButton>
            </View>
          ) : (
            <IconButton
              className="absolute right-2 top-[14px]"
              onPress={() => setIsClickBtn(true)}>
              <PointsIcon />
            </IconButton>
          )}
        </>
      ) : (
        <IconButton className="absolute right-2 top-[14px] rounded-full bg-gray-10 w-6 h-6 items-center justify-center">
          <TrashIcon color="white" width={16} height={16} />
        </IconButton>
      )}
      <View className="absolute left-3 top-3 h-[42px] w-[39px] rounded bg-gray-11 items-center border border-lm-primary">
        <Text className="font-inter text-base font-semibold">{day}</Text>
        <Text className="font-inter text-xs font-normal">{month}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default StoryCard;
