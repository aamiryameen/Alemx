import React, { useEffect, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Camera } from 'react-native-vision-camera';

import { showErrorToast } from 'lib/utils/toast';

import useUser from 'store/user';
import useFeedStories, {
  StoryItemData
} from 'services/stories/get-feed-stories';
import type { RootStackScreenProps } from 'types/navigation';

import HomeStoryCard from './story';
import UserAvatar from 'components/avatar/user';

import PlusIcon from 'assets/svgs/plus.svg';

function HomePageStories() {
  const user = useUser(state => state.user);
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();
  const { data, refetch } = useFeedStories();
  const [profileIds, setProfileIds] = useState<number[]>([]);
  const [cachedData, setCachedData] = useState<StoryItemData[]>([]);
  const [myStories, setMyStories] = useState<StoryItemData | null>(null);

  const handleNavigateToAddStory = async () => {
    const cameraPermission = await Camera.requestCameraPermission();
    const microphonePermission = await Camera.requestMicrophonePermission();

    if (cameraPermission === 'denied' || microphonePermission === 'denied') {
      showErrorToast('Camera or Microphone permission not granted.');
    } else {
      navigation.navigate('AddStory');
    }
  };

  const displayData =
    Array.isArray(cachedData) && cachedData.length > 0
      ? cachedData
      : Array.isArray(data?.data)
      ? data.data.filter(item => item.profile.user_id !== user?.user_id)
      : [];

  useEffect(() => {
    if (data?.data && Array.isArray(data.data)) {
      const ids = data.data.map(item => item.profile.id);
      setProfileIds(ids);

      const myStory = data.data.find(
        item => item.profile.user_id === user?.user_id
      );

      if (myStory) {
        // Устанавливаем вашу историю отдельно
        setMyStories(myStory);
        // Фильтруем остальные истории и сохраняем их в cachedData
        const filteredData = data.data.filter(
          item => item.profile.user_id !== user?.user_id
        );
        setCachedData(filteredData);
      } else {
        // Если вашей истории нет, сохраняем все данные в cachedData
        setCachedData(data.data);
      }
    }
  }, [data]);

  return (
    <ScrollView
      className='flex-row w-full'
      horizontal
      showsHorizontalScrollIndicator={false}>
      {!myStories && (
        <View className='pr-1 w-[134px]'>
          <TouchableOpacity
            className='w-full h-[224px] border border-blue-9 border-dashed rounded-2xl relative pt-3 px-3 pb-6'
            onPress={handleNavigateToAddStory}>
            <View className='flex-row items-center'>
              <UserAvatar
                category={'GRAY'}
                className='w-8 h-8'
                source={{ uri: user?.profile_photo }}
              />
              <Text className='ml-2 font-[AristaProAlternate] text-[11px] font-semibold text-lm-primary'>
                Me
              </Text>
            </View>
            <View className='flex-1 justify-start items-center relative'>
              <Image
                className='absolute w-[100px] h-[100px] top-[10px] left-[50%]'
                style={{ transform: [{ translateX: -50 }] }}
                source={require('assets/images/Xbg.png')}
              />
            </View>
            <View className='flex-col justify-center items-center text-center'>
              <PlusIcon width={16} height={16} />
              <Text className='font-inter text-[12px] font-normal text-gray-5 mt-2'>
                Add story
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      )}
      {myStories && (
        <View className=' w-[134px] px-1'>
          <HomeStoryCard item={myStories} profileIds={profileIds} />
        </View>
      )}
      {Array.isArray(displayData) &&
        displayData.length > 0 &&
        displayData.map(item => (
          <View className=' w-[134px] px-1' key={item.id}>
            <HomeStoryCard item={item} profileIds={profileIds} />
          </View>
        ))}
    </ScrollView>
  );
}

export default HomePageStories;
