import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';

import HomeStoryCard from './story';
import { STORIES } from 'lib/constants/stories';
import useUser from 'store/user';
import UserAvatar from 'components/avatar/user';
import PlusIcon from 'assets/svgs/plus.svg';
import { RootStackScreenProps } from 'types/navigation';
import { useNavigation } from '@react-navigation/native';

function HomePageStories() {
  const user = useUser(state => state.user);
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const handleNavigateToAddStory = () => {
    navigation.navigate('AddStory' as any, {
      screen: 'AddStoryScreen',
    });
  };

  return (
    <View className="flex-row w-full ">
      <View className="pr-1 w-1/3">
        <TouchableOpacity
          className="w-full h-[224px] border border-blue-9 border-dashed rounded-2xl relative pt-3 px-3 pb-6"
          onPress={handleNavigateToAddStory}>
          <View className="flex-row items-center">
            <UserAvatar
              category={'GRAY'}
              className="w-8 h-8"
              source={{ uri: user?.profile_photo }}
            />
            <Text className="ml-2 font-[AristaProAlternate] text-[11px] font-semibold text-lm-primary">
              Me
            </Text>
          </View>
          <View className="flex-1 justify-start items-center relative">
            <Image
              className="absolute w-[100px] h-[100px] top-[10px] left-[50%]"
              style={{ transform: [{ translateX: -50 }] }}
              source={require('assets/images/Xbg.png')}
            />
          </View>
          <View className="flex-col justify-center items-center text-center">
            <PlusIcon width={16} height={16} />
            <Text className="font-inter text-[12px] font-normal text-gray-5 mt-2">
              Add story
            </Text>
          </View>
        </TouchableOpacity>
      </View>
      {STORIES.map(story => (
        <View className=" w-1/3 px-1">
          <View key={story.id}>
            <HomeStoryCard
              count={story.count}
              id={`${story.id}`}
              source={story.source}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

export default HomePageStories;
