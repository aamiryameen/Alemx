import {
  LegacyRef,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState
} from 'react';

import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import { BottomSheetModal } from '@gorhom/bottom-sheet';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import IconButton from 'components/icon-button';
import UserAvatar from 'components/avatar/user';
import ShareLinks from 'components/shareLinks';

import SearchIcon from 'assets/svgs/search.svg';

import useSavedSearchResults from 'services/user/use-saved-search';
import useSearchUsers from 'services/user/use-search-users';

import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import { addPostToMyFeed } from 'services/posts/add-to-my-feed';
import { showSuccessToast } from 'lib/utils/toast';
import LoadingModal from 'components/modals/loading';

interface SharePostActionSheetProps {
  sheetRef: LegacyRef<BottomSheetModal>;
  id: number | null;
  isOpen: boolean;
  isFeed?: boolean;
}

function SharePostActionSheet({
  sheetRef,
  id,
  isOpen,
  isFeed = false
}: SharePostActionSheetProps) {
  const [isSearch, setIsSearch] = useState(false);
  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);

  const handleClickSearch = () => {
    setIsSearch(!isSearch);
  };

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

  const handleCloseWindow = () => {
    //@ts-ignore
    if (sheetRef && sheetRef.current) {
      //@ts-ignore
      sheetRef.current.dismiss();
    }
  };

  async function handleAddToMyFeed() {
    try {
      if (id) {
        await addPostToMyFeed(id);
        handleCloseWindow();
        showSuccessToast('You have successfully added a post to your feed');
      }
    } catch (e) {
      console.error('Error add to my feed: ' + e);
    }
  }

  return (
    <ActionSheet ref={sheetRef} height={317} isLine>
      {isSearch ? (
        <View className='relative z-50'>
          <View
            className={`flex-row items-center justify-between bg-primary-bg h-[40px] border border-gray-2 px-4 rounded-lg pr-[36px]`}>
            <TextInput
              value={searchText}
              onChangeText={handleSearchValueChange}
              placeholder='Search ...'
              className='font-inter text-sm font-normal w-full h-[40px] text-lm-primary mb-1 '
              placeholderTextColor='rgba(255, 255, 255, 0.3)'
            />
            <IconButton onPress={handleClickSearch}>
              <SearchIcon />
            </IconButton>
          </View>
          <UserSearch users={users} searchText={searchText} />
        </View>
      ) : (
        <View className='flex-row justify-between items-center h-[40px]'>
          <Text className='font-inter text-base font-normal text-lm-primary'>
            Share
          </Text>
          <IconButton onPress={handleClickSearch}>
            <SearchIcon />
          </IconButton>
        </View>
      )}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className='border-b border-blue-2 max-h-[96px] mt-4'>
        {savedUsersData &&
          savedUsersData?.data?.users?.map((item, index) => (
            <TouchableOpacity
              key={index}
              className={`flex-col ${
                savedUsersData?.data?.users.length - 1 !== index && 'pr-5'
              } items-center`}>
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
      <ShareLinks
        referralLink={'123'}
        gapInside={25}
        handleCloseSheet={() => {}}
        isPost
        isFeed={isFeed}
        handleAddToMyFeed={handleAddToMyFeed}
      />
    </ActionSheet>
  );
}

const UserSearch = ({
  users,
  searchText
}: {
  users: any;
  searchText: string;
}) => {
  const deferredSearchText = useDeferredValue(searchText);

  const deferredUsers = useMemo(() => {
    return users;
  }, [users]);

  const filteredUsers = useMemo(() => {
    return deferredUsers?.filter((user: any) =>
      user.nickname.toLowerCase().includes(deferredSearchText.toLowerCase())
    );
  }, [deferredSearchText, deferredUsers]);

  return (
    deferredSearchText &&
    Array.isArray(filteredUsers) &&
    filteredUsers.length > 0 && (
      <View className='absolute top-12 left-0 h-auto max-h-[224px] overflow-hidden w-full'>
        <ScrollView className='bg-blue-10 h-full max-h-[224px] px-4 rounded-lg border border-blue-2'>
          {filteredUsers.map((item: any, index: number) => (
            <TouchableOpacity
              key={index}
              className={`flex-row items-center py-2 ${
                index !== filteredUsers.length - 1 && 'border-b border-blue-2'
              }`}>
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
