import React, {
  useMemo,
  useState,
  useCallback,
  useRef,
  useEffect,
} from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  Modal,
  TouchableWithoutFeedback,
  ScrollView,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import LoadingIndicator from 'components/loading-indicator';
import { CompositeScreenProps, useRoute } from '@react-navigation/native';
import ScreenHeader from 'components/screen-header';
import { RootStackScreenProps, StoriesStackParamList } from 'types/navigation';
import IconButton from 'components/icon-button';
import EyeIcon from 'assets/svgs/light-eye.svg';
import OffEyeIcon from 'assets/svgs/off-eye.svg';
import { Portal } from '@gorhom/portal';
import FastImage from 'react-native-fast-image';

function BlockAccessStory({ navigation }: RootStackScreenProps<'MyProfile'>) {
  const [searchText, setSearchText] = useState('');
  const [searchUsers, setSearchUsers] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<any | null>(null);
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
  const tempBlockUsers = [
    {
      id: '1',
      avatar: 'https://dssdfsdfsdf.png',
      username: 'Testen Testovich 1',
      isOnline: true,
    },
    {
      id: '2',
      avatar: 'https://dssdfsdfsdf.png',
      username: 'Testen Testovich 2',
      isOnline: true,
    },
    {
      id: '3',
      avatar: 'https://dssdfsdfsdf.png',
      username: 'Testen Testovich 3',
      isOnline: true,
    },
  ];
  const searchValue = searchText;
  const [isOpenModal, setIsOpeModal] = useState<boolean>(false);
  const [isOpenDropdown, setIsOpenDropdown] = useState<boolean>(false);
  const animationValue = useRef(new Animated.Value(0)).current;
  const filteredUsers = tempBlockUsers.filter(item =>
    item.username.toLowerCase().includes(searchUsers.toLowerCase()),
  );

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleSearchUsersChange = useCallback((newValue: string) => {
    setSearchUsers(newValue);
  }, []);

  const openDropdown = () => {
    Animated.timing(animationValue, {
      toValue: 1,
      duration: 300,
      useNativeDriver: false,
    }).start();
    setIsOpenDropdown(true);
  };

  const closeDropdown = () => {
    Animated.timing(animationValue, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false,
    }).start();
    setIsOpenDropdown(false);
  };

  useEffect(() => {
    if (searchValue.trim() !== '') {
      setIsOpeModal(true);
    }
  }, [searchValue]);

  useEffect(() => {
    if (searchUsers.trim() !== '') {
      openDropdown();
    } else {
      closeDropdown();
    }
  }, [searchUsers]);

  const dropdownHeight = animationValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0, filteredUsers.length * 58],
  });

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
            {tempUsers?.map(item => (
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
                    <Caption className="font-inter text-sm font-light text-white ml-3">
                      {item.username}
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
      <Modal
        visible={isOpenModal}
        animationType="none"
        transparent={true}
        onRequestClose={() => setIsOpeModal(false)}>
        <TouchableWithoutFeedback
          onPress={() => setIsOpeModal(false)}
          className="">
          <TouchableWithoutFeedback>
            <View className="flex-1 justify-center items-center bg-black-1 pt-[60px] pb-[40px] px-4">
              <View className="bg-dm-primary h-full w-full pt-[30px] pb-[18px] px-4 rounded-2xl border border-gray-2">
                <ScrollView>
                  <Text className="font-inter text-[20px] font-normal leading-[36px] text-center text-lm-primary">
                    Block Access
                  </Text>
                  <Text className="font-inter text-[12px] font-medium text-gray-1 mx-12 mt-[14px] text-center">
                    Select users who will not have access to your story
                  </Text>
                  <View className="mt-[38px] relative">
                    <SearchBar
                      value={searchUsers}
                      handleValueChange={handleSearchUsersChange}
                    />
                    <Animated.View
                      style={[{ height: dropdownHeight }]}
                      className={`absolute left-0 top-[50px] w-full overflow-hidden mt-[6px] bg-primary-bg rounded-lg ${
                        isOpenDropdown && 'border border-gray-2'
                      }`}>
                      <ScrollView className="pl-4" nestedScrollEnabled={true}>
                        {filteredUsers.map((item, index) => (
                          <TouchableOpacity
                            key={item.id}
                            className={`flex-row items-center py-[8px] ${
                              filteredUsers.length - 1 !== index &&
                              'border-b border-blue-7'
                            }`}>
                            <UserAvatar
                              className="w-10 h-10"
                              source={{ uri: item.avatar }}
                              category="GRAY"
                            />
                            <Caption className="font-inter text-sm font-light text-gray-5 ml-3">
                              {highlightText({
                                text: item.username,
                                highlight: searchUsers,
                              })}
                            </Caption>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </Animated.View>
                  </View>
                  <View className="mt-5 -z-10">
                    {isLoading ? (
                      <LoadingIndicator />
                    ) : (
                      <>
                        {tempBlockUsers?.map(item => (
                          <View key={item.id} className="relative">
                            <TouchableOpacity
                              onPress={() => {
                                setIsOpeModal(false);
                                navigation.navigate('PublicProfile', {
                                  screen: 'Profile',
                                  params: {
                                    id: item.id,
                                  },
                                });
                              }}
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
                                <Caption className="font-inter text-sm font-light text-white ml-3">
                                  {item.username}
                                </Caption>
                              </View>
                              <IconButton>
                                <OffEyeIcon color="white" />
                              </IconButton>
                            </TouchableOpacity>
                          </View>
                        ))}
                      </>
                    )}
                  </View>
                </ScrollView>
                <TouchableOpacity
                  className="bg-red-1 rounded-lg justify-center items-center h-[49px]"
                  // onPress={() => handleSubmit(handleSaveChanges)}
                >
                  <Text className="font-inter text-sm font-semibold text-lm-primary">
                    SUBMIT
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="rounded-lg justify-center items-center h-[49px] mt-2"
                  onPress={() => setIsOpeModal(false)}>
                  <Text className="font-inter text-sm font-semibold text-lm-primary">
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
}

export default BlockAccessStory;
