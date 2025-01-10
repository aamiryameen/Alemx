import React, { useState, useCallback } from 'react';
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

function BlockAccessStory({ navigation }: RootStackScreenProps<'MyProfile'>) {
  const [searchText, setSearchText] = useState('');
  const isLoading = false;
  const route = useRoute();
  //@ts-ignore
  const { storyId } = route.params;
  const tempUsers = [
    {
      id: '1',
      avatar: 'https://dssdfsdfsdf.png',
      username: 'Testen Testovich 1',
      isOnline: false,
      isBlock: true,
    },
    {
      id: '2',
      avatar: 'https://dssdfsdfsdf.png',
      username: 'Testen Testovich 2',
      isOnline: true,
      isBlock: false,
    },
  ];
  const searchValue = searchText;
  const filteredUsers = tempUsers.filter(item =>
    item.username.toLowerCase().includes(searchValue.toLowerCase()),
  );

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
              <View key={item.id} className="relative">
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('PublicProfile', {
                      screen: 'Profile',
                      params: {
                        id: item.id,
                      },
                    })
                  }
                  className="flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2">
                  <View className="flex-row items-center">
                    <View className="relative">
                      <UserAvatar
                        className="w-10 h-10"
                        source={{ uri: item.avatar! }}
                        category="GRAY"
                      />
                      <View
                        className={`w-[10px] h-[10px] rounded-full ${
                          item.isOnline ? 'bg-green-1' : 'bg-gray-4'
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
                  <IconButton>
                    {item.isBlock ? <OffEyeIcon color="white" /> : <EyeIcon />}
                  </IconButton>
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
