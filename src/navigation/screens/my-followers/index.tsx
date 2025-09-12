import React, { useMemo, useState, useCallback, useRef } from 'react';

import { Alert, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CompositeScreenProps } from '@react-navigation/native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import type { MenuSheetButtonProps } from 'components/menu-sheet-button';

import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import LoadingIndicator from 'components/loading-indicator';
import MenuSheet from 'components/bottom-sheets/menu-sheet';
import MenuSheetButton from 'components/menu-sheet-button';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import ShareLinks from 'components/shareLinks';

import type {
  MyProfileStackScreenProps,
  RootStackScreenProps
} from 'types/navigation';
import type { FollowerUser } from 'types/services/user';

import SDK from 'lib/mirrorfly-sdk';

import useReferralLink from 'services/user/use-referral-link';
import useMyFollowers from 'services/user/use-my-followers';

import PointsIcon from 'assets/svgs/points.svg';
import MessageIcon from 'assets/svgs/message.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import ShareIcon from 'assets/svgs/share-story.svg';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function MyFollowersScreen({ navigation }: ScreenProps) {
  const [searchText, setSearchText] = useState('');
  const rowRefs = useRef<Record<string, View>>({});
  const [activeUser, setActiveUser] = useState<FollowerUser | null>(null);
  const shareRef = useRef<BottomSheetModal>(null);

  const searchValue = searchText;
  const { data, isLoading } = useMyFollowers(searchValue);
  const menuSheetRef = useRef<BottomSheetModal>(null);
  const { data: referralData, refetch } = useReferralLink({
    user_id: activeUser?.user_id || ''
  });

  const handleMenuPress = useCallback((user: FollowerUser) => {
    menuSheetRef.current?.present();
    setActiveUser(user);
  }, []);
  const handleCloseShareSheet = useCallback(() => {
    shareRef.current?.dismiss();
  }, []);

  const users = useMemo(() => {
    return data?.pages?.map(i => i.data.followers).flat();
  }, [data]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleMenuClose = useCallback(() => {
    menuSheetRef.current?.dismiss();
  }, []);

  const handleOpenShareSheet = useCallback(() => {
    shareRef.current?.present();
  }, []);

  const followersBtns: MenuSheetButtonProps[] = [
    {
      icon: <MessageIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Send message',
      onPress: () => handleNavigateToChat()
    },
    {
      icon: <FlagIcon />,
      text: 'Report'
    },
    {
      icon: <TrashIcon color='rgba(113, 113, 113, 1)' />,
      text: 'Remove'
      // onPress: () => Alert.alert('Remove')
    },
    {
      icon: <ShareIcon color='rgba(113, 113, 113, 1)' width={24} height={24} />,
      text: 'Share',
      onPress: () => {
        refetch();
        handleMenuClose();
        handleOpenShareSheet();
      }
    }
  ];

  function handleNavigateToChat() {
    if (activeUser) {
      const userJidData = SDK.getJid(activeUser?.user_id);

      const userJid = userJidData?.userJid || '';

      navigation.navigate('BottomTabs', {
        screen: 'ChatsStack',
        params: {
          screen: 'Messages',
          params: {
            userId: activeUser?.user_id as string,
            chatUser: userJid
          }
        }
      });

      handleMenuClose();
      setActiveUser(null);
    }
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <View className='mx-3'>
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
      </View>
      <View className='flex-1 mt-5 px-3'>
        {isLoading ? (
          <LoadingIndicator />
        ) : (
          <>
            {users?.map(item => (
              <View
                key={item.user_id}
                ref={ref => (rowRefs.current[item.user_id] = ref!)}
                className='relative'>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate('PublicProfile', {
                      screen: 'Profile',
                      params: {
                        id: item.user_id
                      }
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
                    onPress={() => handleMenuPress(item)}>
                    <PointsIcon
                      color='rgba(113, 113, 113, 1)'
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
      <MenuSheet ref={menuSheetRef} height={followersBtns.length * 50}>
        {followersBtns.map(btn => (
          <MenuSheetButton
            key={btn.text}
            icon={btn.icon}
            text={btn.text}
            onPress={btn.onPress}
          />
        ))}
      </MenuSheet>
      <ActionSheet ref={shareRef} height={176} isLine>
        <View className='flex-1 max-h-[155px] pt-4'>
          <ShareLinks
            referralLink={referralData?.data?.url}
            title='Share profile'
            handleCloseSheet={handleCloseShareSheet}
          />
        </View>
      </ActionSheet>
    </SafeAreaView>
  );
}

export default MyFollowersScreen;
