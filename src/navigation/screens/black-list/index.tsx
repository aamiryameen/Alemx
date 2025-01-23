import React, { useMemo, useState, useCallback, useRef } from 'react';
import {
  TouchableOpacity,
  View,
  findNodeHandle,
  UIManager,
  Text,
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
import ScreenHeader from 'components/screen-header';
import useBlockUsers from 'services/user/block-users';
import { unBlockUser } from 'services/user/block-user';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function BlackListScreen({ navigation }: ScreenProps) {
  const [searchText, setSearchText] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<any | null>(null);
  const { data: dataBlockUsers, isLoading, refetch } = useBlockUsers();
  const searchValue = searchText;

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleUnBlockUser = async (id: string) => {
    try {
      await unBlockUser(id);
      await refetch();
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <ScreenHeader
        title="Black List"
        customHandle={() => navigation.goBack()}
        rightElement={<View className="w-[32px]" />}
        st="flex-row justify-between"
        textStyles="text-center"
      />
      <View className="items-center">
        <Text className="font-inter text-xs font-medium text-gray-5 text-center max-w-[222px]">
          Select users who will not have access to your story
        </Text>
      </View>
      <View className="mx-3 mt-[30px]">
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
            {dataBlockUsers?.map(item => (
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
                        source={{ uri: item.profile_photo! }}
                        category="GRAY"
                      />
                      {/* <View
                        className={`w-[10px] h-[10px] rounded-full ${
                          item.isOnline ? 'bg-green-1' : 'bg-gray-4'
                        } absolute right-0 bottom-0`}
                      /> */}
                    </View>
                    <Caption className="font-inter text-sm font-light text-white ml-3">
                      {item.username}
                    </Caption>
                  </View>
                  <TouchableOpacity
                    className="border border-red-1 py-[6px] px-[10px] rounded-[4px]"
                    onPress={() => handleUnBlockUser(item.id)}>
                    <Text className="font-inter text-xs font-medium text-gray-1">
                      Unblock
                    </Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

export default BlackListScreen;
