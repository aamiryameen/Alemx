// react
import React, {
  useMemo,
  useState,
  useCallback,
  useDeferredValue,
  useRef
} from 'react';

import { ScrollView, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import LoadingIndicator from 'components/loading-indicator';
import useFollowers from 'services/user/use-user-followers';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';

import type { PublicProfileStackScreenProps } from 'types/navigation';

import SDK from 'lib/mirrorfly-sdk';

import PointsIcon from 'assets/svgs/points.svg';
import MoneyIcon from 'assets/svgs/money.svg';
import ChatIcon from 'assets/svgs/message.svg';
import BlockIcon from 'assets/svgs/block.svg';

function PublicFollowersScreen({
  navigation,
  route
}: PublicProfileStackScreenProps<'Followers'>) {
  const user_id = route.params?.user_id;
  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);
  const [activeMenuId, setActiveMenuId] = useState<any | null>(null);

  const { data, isLoading } = useFollowers({
    user_id,
    keyword: searchValue
  });

  const users = useMemo(() => {
    return data?.pages?.map(i => i.data.followers).flat();
  }, [data]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  function handleRedirectToChat(userId: string) {
    const userJidData = SDK.getJid(activeMenuId);

    const userJid = userJidData?.userJid || '';

    //@ts-ignore
    navigation.navigate('BottomTabs', {
      screen: 'ChatsStack',
      params: {
        screen: 'Messages',
        params: {
          userId,
          chatUser: userJid
        }
      }
    });
  }

  const otherBtns: PopupButtonsData[] = [
    {
      icon: <MoneyIcon color='#717171' />,
      text: 'Send money',
      handleClick: () => {}
    },
    {
      icon: <ChatIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Send message',
      handleClick: () => handleRedirectToChat(activeMenuId)
    },
    {
      icon: <BlockIcon />,
      text: 'Block',
      handleClick: () => {}
    }
  ];

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <View className='mx-3'>
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
      </View>
      <ScrollView className='flex-1 mt-4 px-3'>
        {isLoading ? (
          <LoadingIndicator />
        ) : (
          <View>
            {users?.map((item, index) => (
              <View
                key={item.user_id}
                className={`relative`}
                style={{
                  zIndex: 1 - index
                }}>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('Profile', {
                      id: item.user_id
                    })
                  }
                  className='flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2'>
                  <View className='flex-row items-center'>
                    <UserAvatar
                      className='w-10 h-10'
                      source={{ uri: item.profile_photo! }}
                      category='GRAY'
                    />
                    <Caption className='font-inter text-sm font-light text-white ml-3'>
                      {item.username}
                    </Caption>
                  </View>
                  <TouchableOpacity
                    className='rotate-90'
                    onPress={() => setActiveMenuId(item.user_id)}>
                    <PointsIcon
                      color='rgba(113, 113, 113, 1)'
                      height={24}
                      width={24}
                    />
                  </TouchableOpacity>
                </TouchableOpacity>
                <PopupButtons
                  isOpen={activeMenuId === item.user_id}
                  data={otherBtns}
                  styles={{ rowGap: 8 }}
                  st='z-50 right-[45px] top-[20px]'
                />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default PublicFollowersScreen;
