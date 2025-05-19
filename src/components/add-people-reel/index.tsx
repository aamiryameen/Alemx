import {
  createRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';

import {
  View,
  Dimensions,
  TouchableOpacity,
  Text,
  Keyboard,
  Animated,
  TextInput
} from 'react-native';
import BottomSheet, { BottomSheetModal } from '@gorhom/bottom-sheet';

import ActionSheet from 'components/bottom-sheets/action-sheet';
import { ReelCreateData } from 'navigation/screens/add-reel';
import useSavedSearchResults from 'services/user/use-saved-search';
import useSearchUsers from 'services/user/use-search-users';
import { SAVED_SEARCH_USERS_LIMIT } from 'lib/constants/pagination';
import SearchReels from 'components/search-reels';
import { FlashList } from '@shopify/flash-list';
import UserAvatar from 'components/avatar/user';

interface PollReelProps {
  sheetRef: React.RefObject<BottomSheetModal> | null;
  reel: ReelCreateData;
  setReel: (value: ReelCreateData) => void;
}

const screenHeight = Dimensions.get('window').height;
const sheetHeight = screenHeight * 0.85;

function AddPeopleReel({ sheetRef, reel, setReel }: PollReelProps) {
  const [tempUsers, setTempUsers] = useState<
    {
      id: string;
      nickname: string;
      profile_photo: string;
    }[]
  >([]);
  const [searchValue, setSearchValue] = useState('');
  const { data: savedUsersData, isLoading: savedUsersLoading } =
    useSavedSearchResults();
  const { data: searchedUsersData, isLoading: usersLoading } =
    useSearchUsers(searchValue);

  const users = useMemo(() => {
    if (!!searchValue) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat();
    } else {
      return savedUsersData?.data.users.slice(0, SAVED_SEARCH_USERS_LIMIT);
    }
  }, [
    searchedUsersData,
    savedUsersData,
    searchValue,
    SAVED_SEARCH_USERS_LIMIT
  ]);

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, []);

  function handleSearch(value: string) {
    setSearchValue(value);
  }

  function toggleActiveUser(user: {
    id: string;
    nickname: string;
    profile_photo: string;
  }) {
    setTempUsers(prev => {
      const exists = prev.some(u => u.id === user.id);
      if (exists) {
        return prev.filter(u => u.id !== user.id);
      } else {
        return [...prev, user];
      }
    });
  }

  function handleSavePeople() {
    if (tempUsers.length !== 0) {
      setReel({
        ...reel,
        people: [...tempUsers]
      });
      handleSheetDismiss();
    }
  }

  useEffect(() => {
    if (reel.people) {
      setTempUsers(reel.people);
    } else {
      setTempUsers([]);
    }
  }, [reel.people]);

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title='Add people'>
      <View className='flex-1 relative'>
        <TouchableOpacity className='absolute top-[-27px] right-0'>
          <Text
            className={`font-inter font-normal text-[17px] ${
              tempUsers.length !== 0 ? 'text-lm-primary' : 'text-gray-21'
            }`}
            onPress={handleSavePeople}>
            Done
          </Text>
        </TouchableOpacity>
        <View className='mt-[19px] mb-4'>
          <SearchReels value={searchValue} handleChange={handleSearch} />
        </View>
        <FlashList
          data={users}
          estimatedItemSize={200}
          keyExtractor={item => item.id.toString()}
          ListHeaderComponent={<></>}
          showsVerticalScrollIndicator={false}
          extraData={tempUsers}
          renderItem={({ item }) => (
            // <TouchableOpacity
            //   className='flex-row items-center justify-between my-[9px]'
            //   onPress={() => toggleActiveUser({

            //   })}>
            //   <View className='flex-row items-center'>
            //     <UserAvatar
            //       category={'GRAY'}
            //       className='w-10 h-10'
            //       source={{ uri: item?.profile_photo as string }}
            //     />
            //     <Text className='font-sans font-normal text-base text-lm-primary ml-4'>
            //       {item?.nickname}
            //     </Text>
            //   </View>
            //   <View
            //     className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
            //       tempUsers.includes(item.id.toString())
            //         ? 'border-red-8'
            //         : 'border-gray-21'
            //     }`}>
            //     {tempUsers.includes(item.id.toString()) && (
            //       <View className='w-full h-full bg-red-8 rounded-full' />
            //     )}
            //   </View>
            // </TouchableOpacity>
            <TouchableOpacity
              className='flex-row items-center justify-between my-[9px]'
              onPress={() =>
                toggleActiveUser({
                  id: item.id,
                  nickname: item.nickname,
                  profile_photo: item.profile_photo as string
                })
              }>
              <View className='flex-row items-center'>
                <UserAvatar
                  category={'GRAY'}
                  className='w-10 h-10'
                  source={{ uri: item?.profile_photo as string }}
                />
                <Text className='font-sans font-normal text-base text-lm-primary ml-4'>
                  {item?.nickname}
                </Text>
              </View>
              <View
                className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                  tempUsers.some(u => u.id === item.id)
                    ? 'border-red-8'
                    : 'border-gray-21'
                }`}>
                {tempUsers.some(u => u.id === item.id) && (
                  <View className='w-full h-full bg-red-8 rounded-full' />
                )}
              </View>
            </TouchableOpacity>
          )}
          onEndReachedThreshold={0.5}
        />
      </View>
    </ActionSheet>
  );
}

export default AddPeopleReel;
