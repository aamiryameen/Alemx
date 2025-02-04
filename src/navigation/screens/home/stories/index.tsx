import React from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

import HomeStoryCard from './story';
import { STORIES } from 'lib/constants/stories';
import useUser from 'store/user';
import UserAvatar from 'components/avatar/user';
import PlusIcon from 'assets/svgs/plus.svg';
import { RootStackScreenProps } from 'types/navigation';
import { useNavigation } from '@react-navigation/native';

export interface StoryHomeData {
  success: boolean;
  data: StoryItemData[];
}

export interface StoryItemData {
  profile: {
    id: number;
    user_id: string;
    username: string;
    nickname: string;
    profile_photo: string | null;
  };
  id: number;
  story_id: string;
  story_images: {
    story_id: number;
    image_id: number;
    images: {
      id: number;
      is_paid: boolean;
      filters: string;
      image_url: string;
    };
  }[];
}

function HomePageStories() {
  const user = useUser(state => state.user);
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

  const handleNavigateToAddStory = () => {
    navigation.navigate('AddStory' as any, {
      screen: 'AddStoryScreen',
    });
  };

  const stories = {
    success: true,
    data: [
      {
        profile: {
          id: 2,
          user_id: '326319c54cd746f0bac3ff52532ff8d5',
          username: 'abcs abc',
          nickname: 'abc',
          profile_photo: null,
        },
        id: 2,
        story_id: 'a97f309f676846a683470debdafc0fea',
        story_images: [
          {
            story_id: 2,
            image_id: 12,
            images: {
              id: 12,
              is_paid: false,
              filters: '{}',
              image_url:
                'https://dpgpxxmt6druy.cloudfront.net/photos/abf981cb08374ea0b244f1f852f9fda3/stories/25ac8f08.png',
            },
          },
        ],
      },
      {
        profile: {
          id: 3,
          user_id: 'dd8c251d26474485afffbeb832260d0a',
          username: '123',
          nickname: '123',
          profile_photo: null,
        },
        id: 3,
        story_id: '18734c50f1d54814bbddc094a69fb00f',
        story_images: [
          {
            story_id: 3,
            image_id: 14,
            images: {
              id: 14,
              is_paid: false,
              filters: "{'ba;a;a': 1.002, 'shotatam': 0.11}",
              image_url:
                'https://dpgpxxmt6druy.cloudfront.net/photos/abf981cb08374ea0b244f1f852f9fda3/stories/21e22413.png',
            },
          },
        ],
      },
      {
        profile: {
          id: 2,
          user_id: '326319c54cd746f0bac3ff52532ff8d5',
          username: 'abc',
          nickname: 'abc',
          profile_photo: null,
        },
        id: 2,
        story_id: 'a97f309f676846a683470debdafc0fea',
        story_images: [
          {
            story_id: 2,
            image_id: 12,
            images: {
              id: 12,
              is_paid: false,
              filters: '{}',
              image_url:
                'https://dpgpxxmt6druy.cloudfront.net/photos/abf981cb08374ea0b244f1f852f9fda3/stories/25ac8f08.png',
            },
          },
        ],
      },
      {
        profile: {
          id: 3,
          user_id: 'dd8c251d26474485afffbeb832260d0a',
          username: '123',
          nickname: '123',
          profile_photo: null,
        },
        id: 3,
        story_id: '18734c50f1d54814bbddc094a69fb00f',
        story_images: [
          {
            story_id: 3,
            image_id: 14,
            images: {
              id: 14,
              is_paid: false,
              filters: "{'ba;a;a': 1.002, 'shotatam': 0.11}",
              image_url:
                'https://dpgpxxmt6druy.cloudfront.net/photos/abf981cb08374ea0b244f1f852f9fda3/stories/21e22413.png',
            },
          },
        ],
      },
    ],
  };

  return (
    <ScrollView
      className="flex-row w-full"
      horizontal
      showsHorizontalScrollIndicator={false}>
      <View className="pr-1 w-[134px]">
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
      {stories.data.map(item => (
        <View className=" w-[134px] px-1">
          <HomeStoryCard item={item} key={item.id} />
        </View>
      ))}
    </ScrollView>
  );
}

export default HomePageStories;
