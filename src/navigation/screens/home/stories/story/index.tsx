import React, { useMemo } from 'react';
import {
  Text,
  View,
  TouchableOpacity,
  TouchableOpacityProps,
  Image,
} from 'react-native';
import { isTablet } from 'lib/utils/is-tablet';
import { StoryItemData } from '..';
import UserAvatar from 'components/avatar/user';
import { useNavigation } from '@react-navigation/native';
import { RootStackScreenProps } from 'types/navigation';

interface HomeStoryCardProps extends TouchableOpacityProps {
  item: StoryItemData;
}

function HomeStoryCard({ item }: HomeStoryCardProps) {
  const isTabletDevice = useMemo(() => isTablet(), []);
  const navigation = useNavigation();

  const handleNavigateToStory = (storyId: number) => {
    navigation.navigate('PreviewStory');
  };

  return (
    <TouchableOpacity
      className={`
        ${isTabletDevice ? 'h-[448px]' : 'h-[224px]'}
        w-full rounded-xl overflow-hidden relative
      `}
      onPress={() => handleNavigateToStory(item.id)}>
      <Image
        source={{ uri: item?.story_images[0]?.images?.image_url }}
        className="w-full h-full object-cover rounded"
      />
      <View className="absolute top-0 left-0 right-0 bottom-0 bg-[#0000004D]" />
      <View className="absolute top-2 left-2 flex-row items-center">
        <UserAvatar
          category={'GRAY'}
          className="w-8 h-8"
          source={{ uri: item?.profile?.profile_photo as string }}
        />
        <View className="ml-1.5">
          <Text className="text-sm leading-4 font-int-medium text-lm-primary ">
            {item?.profile?.username?.split(' ')[0]}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default HomeStoryCard;
