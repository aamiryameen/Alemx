import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeWidgets from './widgets';
import HomePageStories from './stories';
import AttentionButton from 'components/attention-button';
import useFeedPosts from 'services/posts/get-feed-posts';
import ProfilePosts from 'components/profile-posts';
import { useNavigation } from '@react-navigation/native';
import LoadingModal from 'components/modals/loading';

function HomeScreen() {
  const { data, isLoading, refetch } = useFeedPosts();
  const [activeMenuId, setActiveMenuId] = useState<number | null>(null);
  const navigation = useNavigation();

  const handleAllRefetch = async () => {
    await refetch();
  };

  return (
    <SafeAreaView className="flex-1" edges={['left', 'right']}>
      {isLoading && <LoadingModal />}
      <ScrollView>
        <View className="flex-1 mx-3">
          <HomePageStories />
          <HomeWidgets />
        </View>
        <View className="mx-3 mt-[-10px]">
          <AttentionButton />
        </View>
        <View className="px-4 mb-2 mt-4">
          {data?.posts.data?.slice(0, 10).map((item, index) => (
            <ProfilePosts
              key={index}
              item={item}
              activeMenuId={activeMenuId}
              setActiveMenuId={setActiveMenuId}
              refetch={handleAllRefetch}
              isFeed
              //@ts-ignore
              navigation={navigation}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default HomeScreen;
