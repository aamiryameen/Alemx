import { useCallback, useDeferredValue, useMemo, useState } from 'react';

import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView,
  Dimensions
} from 'react-native';

import { BottomSheetModal } from '@gorhom/bottom-sheet';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import ShareLinks from 'components/shareLinks';

import useSavedSearchResults from 'services/user/use-saved-search';
import useSearchUsers from 'services/user/use-search-users';
import useUser from 'store/user';

import { getProfileForChat } from 'services/user/get-profile-for-chat';
import { addPostToMyFeed } from 'services/posts/add-to-my-feed';

import { showSuccessToast } from 'lib/utils/toast';
import { handleSendSharePost } from 'lib/mirrorfly-utils';
import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';

import type { SearchedUserType } from 'types/services/user';

import SearchIcon from 'assets/svgs/search.svg';
import { countSharePost } from 'services/posts/count-share-post';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';

interface SharePostActionSheetProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  id: number | null;
  isOpen: boolean;
  isFeed?: boolean;
  photoLink: string;
  toggleFeedRepost?: (value: number) => void;
  shareId: string;
  refetch: () => void;
  customLink: string | null;
}

interface UserSearchProps {
  users: SearchedUserType[];
  searchText: string;
  handleSendMessage: (value: SearchedUserType, save: boolean) => void;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function SharePostActionSheet({
  sheetRef,
  id,
  isOpen,
  isFeed = false,
  photoLink,
  toggleFeedRepost,
  shareId,
  refetch,
  customLink
}: SharePostActionSheetProps) {
  const [isSearch, setIsSearch] = useState(false);
  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);
  const me = useUser(state => state.user);
  const [isFocus, setIsFocus] = useState(false);

  function handleClickSearch() {
    setIsSearch(!isSearch);
  }

  const { data: savedUsersData, isLoading: savedUsersLoading } =
    useSavedSearchResults();

  const { data: searchedUsersData, isLoading: usersLoading } =
    useSearchUsers(searchValue);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const users = useMemo(() => {
    if (!isOpen) {
      return [];
    }

    if (!!searchValue) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat();
    } else {
      return savedUsersData?.data.users.slice(0, SAVED_SEARCH_USERS_LIMIT);
    }
  }, [
    searchedUsersData,
    savedUsersData,
    searchValue,
    isOpen,
    SAVED_SEARCH_USERS_LIMIT
  ]);

  function handleCloseWindow() {
    if (sheetRef && sheetRef.current) {
      sheetRef.current.dismiss();
    }
  }

  async function handleAddToMyFeed() {
    try {
      if (shareId) {
        await addPostToMyFeed(shareId);
        handleCloseWindow();
        toggleFeedRepost && toggleFeedRepost(id);
        showSuccessToast('You have successfully added a post to your feed');
      }
    } catch (e) {
      console.error('Error add to my feed: ' + e);
    }
  }

  async function handleSendMessage(user: SearchedUserType, save: boolean) {
    try {
      const publicUser = await getProfileForChat({ id: user.id, save });

      const data = {
        icon: photoLink,
        id
      };

      const chatUser = `${publicUser?.data?.user_id}@alemxlimited-xmpp.mirrorfly.com`;

      handleSendSharePost({
        message: `post-share-link${JSON.stringify(data)}`,
        metadata: {
          images: `${me?.profile_photo}-p-${publicUser?.data?.profile_photo}`,
          nickNames: `${me?.nickname}-n-${publicUser?.data?.nickname}`,
          userIds: `${me?.user_id}-u-${publicUser?.data?.user_id}`
        },
        chatUser
      });

      handleCloseWindow();
      await countSharePost(shareId);
      await refetch();
      toggleFeedRepost && toggleFeedRepost(id as number);
      showSuccessToast(`You've successfully shared the post`);
    } catch (e) {
      console.error('Error get profile: ' + e);
    }
  }

  return (
    <ActionSheetScroll
      ref={sheetRef}
      height={isFocus ? sheetHeight : 317}
      isLine
      onSheetClose={() => {
        setIsSearch(false);
        setSearchText('');
        setIsFocus(false);
      }}>
      <View className='flex-1 flex-col justify-between'>
        <View className='mb-4'>
          {isSearch ? (
            <View className='relative z-50'>
              <View className='flex-row items-center justify-between bg-primary-bg h-[40px] border border-gray-2 px-4 rounded-lg pr-[36px]'>
                <TextInput
                  value={searchText}
                  onChangeText={handleSearchValueChange}
                  placeholder='Search ...'
                  className='font-inter text-sm font-normal w-full h-[40px] text-lm-primary mb-1 '
                  placeholderTextColor='rgba(255, 255, 255, 0.3)'
                  onFocus={() => setIsFocus(true)}
                  onBlur={() => setIsFocus(false)}
                />
                <IconButton onPress={handleClickSearch}>
                  <SearchIcon color='white' />
                </IconButton>
              </View>
              <UserSearch
                users={users as SearchedUserType[]}
                searchText={searchText}
                handleSendMessage={handleSendMessage}
              />
            </View>
          ) : (
            <View className='flex-row justify-between items-center h-[40px]'>
              <Text className='font-inter text-base font-normal text-lm-primary'>
                Share
              </Text>
              <IconButton onPress={handleClickSearch}>
                <SearchIcon color='white' />
              </IconButton>
            </View>
          )}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            className='max-h-[96px] mt-4'>
            {savedUsersData &&
              savedUsersData?.data?.users?.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  className={`flex-col ${
                    savedUsersData?.data?.users.length - 1 !== index && 'pr-5'
                  } items-center`}
                  onPress={() => handleSendMessage(item, true)}>
                  <UserAvatar
                    category={'GRAY'}
                    className='w-12 h-12'
                    source={{ uri: item?.profile_photo as string }}
                  />
                  <Text className='font-arista-pro-alternate text-xs font-light text-lm-primary mt-2'>
                    {item.nickname}
                  </Text>
                </TouchableOpacity>
              ))}
          </ScrollView>
        </View>
        <View className='flex-1 max-h-[200px] border-t border-blue-2'>
          <ShareLinks
            referralLink={customLink || ''}
            handleCloseSheet={handleCloseWindow}
            isPost
            isFeed={isFeed}
            handleAddToMyFeed={handleAddToMyFeed}
          />
        </View>
      </View>
    </ActionSheetScroll>
  );
}

const UserSearch = ({
  users,
  searchText,
  handleSendMessage
}: UserSearchProps) => {
  const deferredSearchText = useDeferredValue(searchText);

  const filteredUsers = useMemo(() => {
    if (!users) return [];

    return users.filter(user =>
      user.nickname.toLowerCase().includes(deferredSearchText.toLowerCase())
    );
  }, [deferredSearchText, users]);

  return (
    deferredSearchText &&
    Array.isArray(filteredUsers) &&
    filteredUsers.length > 0 && (
      <View className='absolute top-12 left-0 h-auto max-h-[490px] overflow-hidden w-full'>
        <ScrollView className='bg-blue-10 h-full max-h-[490px] px-4 rounded-lg border border-blue-2'>
          {filteredUsers.map((item, index: number) => (
            <TouchableOpacity
              key={index}
              className={`flex-row items-center py-2 ${
                index !== filteredUsers.length - 1 && 'border-b border-blue-2'
              }`}
              onPress={() => handleSendMessage(item, false)}>
              <UserAvatar
                category={'GRAY'}
                className='w-10 h-10'
                source={{ uri: item.profile_photo as string }}
              />
              <Text className='ml-2 font-inter text-sm font-light text-gray-17'>
                {item.nickname}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    )
  );
};

export default SharePostActionSheet;
