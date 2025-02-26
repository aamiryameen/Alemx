import React, { useState, useCallback, useEffect } from 'react';
import { TouchableOpacity, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import LoadingIndicator from 'components/loading-indicator';
import { useRoute } from '@react-navigation/native';
import { RootStackScreenProps, StoriesStackParamList } from 'types/navigation';
import IconButton from 'components/icon-button';
import EyeIcon from 'assets/svgs/light-eye.svg';
import OffEyeIcon from 'assets/svgs/off-eye.svg';
import useUserBlockAccess from 'services/stories/get-user-stories';
import { blockAccessUser } from 'services/stories/block-user';
import { unBlockAccessUser } from 'services/stories/unblock-user';

function BlockAccessStory({ navigation }: RootStackScreenProps<'MyProfile'>) {
  const [searchText, setSearchText] = useState('');
  const route = useRoute();
  //@ts-ignore
  const { storyId } = route.params;
  const { data, isLoading, refetch } = useUserBlockAccess(storyId);
  const [filteredUsers, setFilteredUsers] = useState<
    {
      user_id: string;
      username: string;
      profile_photo: string;
      is_active: boolean;
      is_blocked: boolean;
    }[]
  >([]);

  const searchValue = searchText;

  useEffect(() => {
    //@ts-ignore
    if (data?.followers) {
      if (!searchValue.trim()) {
        //@ts-ignore
        setFilteredUsers(data.followers);
      } else {
        //@ts-ignore
        const filtered = data.followers.filter((item: Follower) =>
          item.username
            .trim()
            .toLowerCase()
            .includes(searchValue.toLowerCase()),
        );
        setFilteredUsers(filtered);
      }
    }
  }, [data, searchValue]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const highlightText = ({
    text,
    highlight,
  }: {
    text: string;
    highlight: string;
  }): JSX.Element => {
    if (!highlight.trim()) {
      return <Text>{text}</Text>;
    }

    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));

    return (
      <Text>
        {parts.map((part, index) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <Text key={index} style={{ color: 'white' }}>
              {part}
            </Text>
          ) : (
            <Text key={index}>{part}</Text>
          ),
        )}
      </Text>
    );
  };

  const handleBlockUser = async (blocked_id: string) => {
    try {
      const data = {
        blocked_id,
        story_id: storyId,
      };

      await blockAccessUser(data);
      await refetch;

      setFilteredUsers(prevUsers =>
        prevUsers.map(user =>
          user.user_id === blocked_id
            ? { ...user, is_blocked: !user.is_blocked }
            : user,
        ),
      );
    } catch (e) {
      console.error('Error block user: ' + e);
    }
  };

  const handleUnBlockUser = async (blocked_id: string) => {
    try {
      const data = {
        blocked_id,
        story_id: storyId,
      };

      await unBlockAccessUser(data);
      await refetch;

      setFilteredUsers(prevUsers =>
        prevUsers.map(user =>
          user.user_id === blocked_id
            ? { ...user, is_blocked: !user.is_blocked }
            : user,
        ),
      );
    } catch (e) {
      console.error('Error block user: ' + JSON.stringify(e, null, 2));
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <View className="mx-3 mt-1">
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
      </View>
      <View className="flex-1 mt-5 px-3">
        {isLoading ? (
          <LoadingIndicator />
        ) : (
          <>
            {filteredUsers?.map(item => (
              <View key={item.user_id} className="relative">
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('PublicProfile', {
                      screen: 'Profile',
                      params: {
                        id: item.user_id,
                      },
                    })
                  }
                  className="flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2">
                  <View className="flex-row items-center">
                    <View className="relative">
                      <UserAvatar
                        className="w-10 h-10"
                        source={{ uri: item.profile_photo! }}
                        category="GRAY"
                      />
                      <View
                        className={`w-[10px] h-[10px] rounded-full ${
                          item.is_active ? 'bg-green-1' : 'bg-gray-4'
                        } absolute right-0 bottom-0`}
                      />
                    </View>
                    <Caption className="font-inter text-sm font-light text-gray-5 ml-3">
                      {highlightText({
                        text: item.username,
                        highlight: searchValue,
                      })}
                    </Caption>
                  </View>
                  {item.is_blocked ? (
                    <IconButton
                      onPress={() => handleUnBlockUser(item?.user_id)}>
                      <OffEyeIcon color="white" />
                    </IconButton>
                  ) : (
                    <IconButton onPress={() => handleBlockUser(item?.user_id)}>
                      <EyeIcon />
                    </IconButton>
                  )}
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

export default BlockAccessStory;
