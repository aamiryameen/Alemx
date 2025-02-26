import React, { useMemo, useState, useCallback, useRef } from 'react';
import {
  TouchableOpacity,
  View,
  findNodeHandle,
  UIManager,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Portal } from '@gorhom/portal';

import ListEmpty from 'components/list-empty';
import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import useMyFollowers from 'services/user/use-my-followers';
import LoadingIndicator from 'components/loading-indicator';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import PointsIcon from 'assets/svgs/points.svg';
import MoneyIcon from 'assets/svgs/money.svg';
import MessageIcon from 'assets/svgs/message.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import HideIcon from 'assets/svgs/hide.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import ShareIcon from 'assets/svgs/share-story.svg';
import BLockIcon from 'assets/svgs/cancel.svg';
import { CompositeScreenProps } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps,
} from 'types/navigation';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function MyFollowersScreen({ navigation }: ScreenProps) {
  const [searchText, setSearchText] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<any | null>(null);
  const [popupPosition, setPopupPosition] = useState<{
    top: number;
    right: number;
  } | null>(null);

  const rowRefs = useRef<Record<string, View>>({});

  const searchValue = searchText;
  const { data, isLoading } = useMyFollowers(searchValue);

  const users = useMemo(() => {
    return data?.pages?.map(i => i.data.followers).flat();
  }, [data]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const followersBtns: PopupButtonsData[] = [
    {
      icon: <MoneyIcon color="#717171" />,
      text: 'Send money',
      handleClick: () => {},
    },
    {
      icon: <MessageIcon color="rgba(113, 113, 113, 1)" />,
      text: 'Send message',
      handleClick: () => {},
    },
    {
      icon: <FlagIcon />,
      text: 'Report',
      handleClick: () => {},
    },
    {
      icon: <HideIcon />,
      text: 'Hide my stories',
      handleClick: () => {},
    },
    {
      icon: <TrashIcon color="rgba(113, 113, 113, 1)" />,
      text: 'Remove',
      handleClick: () => {},
    },
    {
      icon: <ShareIcon color="rgba(113, 113, 113, 1)" width={24} height={24} />,
      text: 'Share',
      handleClick: () => {},
    },
    {
      icon: <BLockIcon color="rgba(113, 113, 113, 1)" />,
      text: 'Block',
      handleClick: () => {},
    },
  ];

  const handleOpenMenu = (userId: any) => {
    if (activeMenuId === userId) {
      setActiveMenuId(null);
      setPopupPosition(null);
      return;
    }

    if (rowRefs.current[userId]) {
      const handle = findNodeHandle(rowRefs.current[userId]);
      if (handle) {
        UIManager.measure(handle, (x, y, width, height, pageX, pageY) => {
          setPopupPosition({ top: pageY - 10, right: 20 });
          setActiveMenuId(userId);
        });
      }
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <View className="mx-3">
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
            {users?.map(item => (
              <View
                key={item.user_id}
                ref={ref => (rowRefs.current[item.user_id] = ref!)}
                className="relative">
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
                    onPress={() => handleOpenMenu(item.user_id)}>
                    <PointsIcon
                      color="rgba(113, 113, 113, 1)"
                      height={24}
                      width={24}
                    />
                  </TouchableOpacity>
                </TouchableOpacity>
              </View>
            ))}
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
              data={followersBtns}
              styles={{ rowGap: 8 }}
              st=""
            />
          </View>
        </Portal>
      )}
    </SafeAreaView>
  );
}

export default MyFollowersScreen;
