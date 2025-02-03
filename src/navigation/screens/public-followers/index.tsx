import React, {
  useMemo,
  useState,
  useCallback,
  useDeferredValue,
  useRef,
} from 'react';
import {
  findNodeHandle,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import ListEmpty from 'components/list-empty';
import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import LoadingIndicator from 'components/loading-indicator';
import useFollowers from 'services/user/use-user-followers';
import type { FollowerUser } from 'types/services/user';
import type { PublicProfileStackScreenProps } from 'types/navigation';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import { Portal } from '@gorhom/portal';

import PointsIcon from 'assets/svgs/points.svg';
import PlusIcon from 'assets/svgs/plusLight.svg';
import MoneyIcon from 'assets/svgs/money.svg';
import ChatIcon from 'assets/svgs/message.svg';
import BlockIcon from 'assets/svgs/block.svg';
import TrashIcon from 'assets/svgs/trash.svg';

function PublicFollowersScreen({
  navigation,
  route,
}: PublicProfileStackScreenProps<'Followers'>) {
  const user_id = route.params?.user_id;
  const shareRefs = useRef<Record<string, View>>({});
  const otherRefs = useRef<Record<string, View>>({});
  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);
  const [activeMenuId, setActiveMenuId] = useState<any | null>(null);
  const [popupPosition, setPopupPosition] = useState<{
    top: number;
    right: number;
  } | null>(null);
  const [isClickShareUser, setIsClickShareUser] = useState<boolean>(false);

  const { data, isLoading } = useFollowers({
    user_id,
    keyword: searchValue,
  });

  const users = useMemo(() => {
    return data?.pages?.map(i => i.data.followers).flat();
  }, [data]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleOpenShareMenu = (userId: string) => {
    setIsClickShareUser(true);

    if (activeMenuId === userId) {
      setActiveMenuId(null);
      setPopupPosition(null);
      return;
    }

    if (shareRefs.current[userId]) {
      const handle = findNodeHandle(shareRefs.current[userId]);
      if (handle) {
        UIManager.measure(handle, (x, y, width, height, pageX, pageY) => {
          setPopupPosition({ top: pageY - 10, right: 20 });
          setActiveMenuId(userId);
        });
      }
    }
  };

  const handleOpenOtherMenu = (userId: string) => {
    setIsClickShareUser(false);

    if (activeMenuId === userId) {
      setActiveMenuId(null);
      setPopupPosition(null);
      return;
    }

    if (otherRefs.current[userId]) {
      const handle = findNodeHandle(otherRefs.current[userId]);
      if (handle) {
        UIManager.measure(handle, (x, y, width, height, pageX, pageY) => {
          setPopupPosition({ top: pageY - 10, right: 20 });
          setActiveMenuId(userId);
        });
      }
    }
  };

  const shareBtns: PopupButtonsData[] = [
    {
      icon: <MoneyIcon color="#717171" />,
      text: 'Send money',
      handleClick: () => {},
    },
    {
      icon: <ChatIcon color="rgba(113, 113, 113, 1)" />,
      text: 'Send message',
      handleClick: () => {},
    },
    {
      icon: <TrashIcon color="rgba(113, 113, 113, 1)" />,
      text: 'Send message',
      handleClick: () => {},
    },
    {
      icon: <BlockIcon />,
      text: 'Block',
      handleClick: () => {},
    },
  ];

  const otherBtns: PopupButtonsData[] = [
    {
      icon: <PlusIcon />,
      text: 'Follow',
      handleClick: () => {},
    },
    {
      icon: <MoneyIcon color="#717171" />,
      text: 'Send money',
      handleClick: () => {},
    },
    {
      icon: <ChatIcon color="rgba(113, 113, 113, 1)" />,
      text: 'Send message',
      handleClick: () => {},
    },
    {
      icon: <BlockIcon />,
      text: 'Block',
      handleClick: () => {},
    },
  ];

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <View className="mx-3">
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
      </View>
      <View className="flex-1 mt-4 px-3">
        {isLoading ? (
          <LoadingIndicator />
        ) : (
          <>
            <View>
              <Text className="font-inter text-sm font-normal text-lm-primary mb-2">
                Shared followers
              </Text>
              {users?.map(item => (
                <View
                  key={item.user_id}
                  ref={ref => (shareRefs.current[item.user_id] = ref!)}
                  className="relative">
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate('Profile', {
                        id: item.user_id,
                      })
                    }
                    className="flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2">
                    <View className="flex-row items-center">
                      <UserAvatar
                        className="w-10 h-10"
                        source={{ uri: item.profile_photo! }}
                        category="GRAY"
                      />
                      <Caption className="font-inter text-sm font-light text-white ml-3">
                        {item.username}
                      </Caption>
                    </View>
                    <TouchableOpacity
                      className="rotate-90"
                      onPress={() => handleOpenShareMenu(item.user_id)}>
                      <PointsIcon
                        color="rgba(113, 113, 113, 1)"
                        height={24}
                        width={24}
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
            <View className="mt-2">
              <Text className="font-inter text-sm font-normal text-lm-primary mb-2">
                Other followers
              </Text>
              {users?.map(item => (
                <View
                  key={item.user_id}
                  ref={ref => (otherRefs.current[item.user_id] = ref!)}
                  className="relative">
                  <TouchableOpacity
                    onPress={() =>
                      navigation.navigate('Profile', {
                        id: item.user_id,
                      })
                    }
                    className="flex-row items-center justify-between p-3 bg-secondary-bg rounded-lg mb-3 border border-gray-2">
                    <View className="flex-row items-center">
                      <UserAvatar
                        className="w-10 h-10"
                        source={{ uri: item.profile_photo! }}
                        category="GRAY"
                      />
                      <Caption className="font-inter text-sm font-light text-white ml-3">
                        {item.username}
                      </Caption>
                    </View>
                    <TouchableOpacity
                      className="rotate-90"
                      onPress={() => handleOpenOtherMenu(item.user_id)}>
                      <PointsIcon
                        color="rgba(113, 113, 113, 1)"
                        height={24}
                        width={24}
                      />
                    </TouchableOpacity>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </>
        )}
      </View>
      {activeMenuId && popupPosition && (
        <Portal>
          <View
            style={{
              position: 'absolute',
              top: popupPosition.top + 30,
              right: popupPosition.right + 205,
              zIndex: 50,
            }}>
            <PopupButtons
              isOpen
              data={isClickShareUser ? shareBtns : otherBtns}
              styles={{ rowGap: 8 }}
              st=""
            />
          </View>
        </Portal>
      )}
    </SafeAreaView>
  );
}

export default PublicFollowersScreen;
