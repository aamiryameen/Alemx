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
import EyeIcon from 'assets/svgs/eye-reels.svg';
import CoupPeopleIcon from 'assets/svgs/group-people-2.svg';
import GroupPeopleIcon from 'assets/svgs/group-people-3.svg';
import { useCallback, useEffect, useMemo, useState } from 'react';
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

function WhoCanSeeReel({ sheetRef, reel, setReel }: PollReelProps) {
  const [step, setStep] = useState(1);
  const [tempIds, setTempIds] = useState<string[]>([]);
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

  function handleSearch(value: string) {
    setSearchValue(value);
  }

  const handleSheetDismiss = useCallback(() => {
    if (sheetRef?.current) {
      sheetRef.current.dismiss();
    }
  }, []);

  function toggleActiveUser(id: string) {
    setTempIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(userId => userId !== id);
      } else {
        return [...prev, id];
      }
    });
  }

  function handleAddCloseFriends() {
    if (tempIds.length !== 0) {
      setReel({
        ...reel,
        whoCanSee: 'Close friends',
        closeFriend: [...tempIds]
      });
      setStep(1);
      handleSheetDismiss();
    }
  }

  function handleDismissCloseFriends() {
    setStep(1);
    reel.closeFriend ? setTempIds(reel.closeFriend) : setTempIds([]);
  }

  useEffect(() => {
    if (!reel.whoCanSee) {
      setReel({
        ...reel,
        whoCanSee: 'Everyone'
      });
    } else if (reel.closeFriend) {
      setTempIds(reel.closeFriend);
    }
  }, []);

  return (
    <ActionSheet
      ref={sheetRef}
      height={sheetHeight}
      bg='rgba(19, 20, 32, 1)'
      btnClose
      title={step === 1 ? 'Who can see this reel' : 'Close friends'}
      handleBtnCustomClose={
        step === 1 ? handleSheetDismiss : handleDismissCloseFriends
      }>
      {step === 1 && (
        <View className='flex-1 relative mt-4'>
          <TouchableOpacity
            className='flex-row items-center justify-between py-[19px] px-[6px]'
            onPress={() => {
              setReel({
                ...reel,
                whoCanSee: 'Everyone',
                closeFriend: null
              });
              setTempIds([]);
            }}>
            <View className='flex-row items-center '>
              <EyeIcon />
              <Text className='font-inter font-normal text-[16px] text-lm-primary ml-4'>
                Everyone
              </Text>
            </View>
            <View
              className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                reel.whoCanSee === 'Everyone'
                  ? 'border-red-8'
                  : 'border-gray-21'
              }`}>
              {reel.whoCanSee === 'Everyone' && (
                <View className='w-full h-full bg-red-8 rounded-full' />
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            className='flex-row items-center justify-between py-[19px] px-[6px]'
            onPress={() => {
              setReel({
                ...reel,
                whoCanSee: 'Followers',
                closeFriend: null
              });
              setTempIds([]);
            }}>
            <View className='flex-row items-center '>
              <CoupPeopleIcon />
              <Text className='font-inter font-normal text-[16px] text-lm-primary ml-4'>
                Followers
              </Text>
            </View>
            <View
              className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                reel.whoCanSee === 'Followers'
                  ? 'border-red-8'
                  : 'border-gray-21'
              }`}>
              {reel.whoCanSee === 'Followers' && (
                <View className='w-full h-full bg-red-8 rounded-full' />
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            className='flex-row items-center justify-between py-[19px] px-[6px]'
            onPress={() => {
              setStep(2);
            }}>
            <View className='flex-row items-center '>
              <GroupPeopleIcon />
              <View className='ml-4'>
                <Text className='font-inter font-normal text-[16px] text-lm-primary'>
                  Сlose friends
                </Text>
                {reel.closeFriend && reel.closeFriend.length !== 0 && (
                  <Text className='font-inter font-normal text-[13px] text-gray-20 mt-[2px]'>
                    {reel.closeFriend.length === 1
                      ? `${reel.closeFriend.length} friend`
                      : `${reel.closeFriend.length} friends`}
                  </Text>
                )}
              </View>
            </View>
            <View
              className={`w-[26px] h-[26px] rounded-full p-[6px] border ${
                reel.whoCanSee === 'Close friends'
                  ? 'border-red-8'
                  : 'border-gray-21'
              }`}>
              {reel.whoCanSee === 'Close friends' && (
                <View className='w-full h-full bg-red-8 rounded-full' />
              )}
            </View>
          </TouchableOpacity>
        </View>
      )}
      {step === 2 && (
        <View className='flex-1 relative mt-4'>
          <View className='mt-[19px] mb-4'>
            <SearchReels value={searchValue} handleChange={handleSearch} />
          </View>
          <FlashList
            data={users}
            estimatedItemSize={200}
            keyExtractor={item => item.id.toString()}
            ListHeaderComponent={<></>}
            showsVerticalScrollIndicator={false}
            extraData={tempIds}
            renderItem={({ item }) => (
              <TouchableOpacity
                className='flex-row items-center justify-between my-[9px]'
                onPress={() => toggleActiveUser(item.id.toString())}>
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
                    tempIds.includes(item.id.toString())
                      ? 'border-red-8'
                      : 'border-gray-21'
                  }`}>
                  {tempIds.includes(item.id.toString()) && (
                    <View className='w-full h-full bg-red-8 rounded-full' />
                  )}
                </View>
              </TouchableOpacity>
            )}
            onEndReachedThreshold={0.5}
          />
          {tempIds.length !== 0 && (
            <TouchableOpacity className='absolute top-[-43px] right-0'>
              <Text
                className={`font-inter font-normal text-[17px] ${
                  tempIds.length !== 0 ? 'text-lm-primary' : 'text-gray-21'
                }`}
                onPress={() => {
                  reel.closeFriend
                    ? setTempIds(reel.closeFriend)
                    : setTempIds([]);
                }}>
                Clear all
              </Text>
            </TouchableOpacity>
          )}
          {tempIds.length !== 0 && (
            <View className='border-t border-gray-2 mx-[-20px] px-5'>
              <TouchableOpacity
                className='h-[46px] rounded-xl bg-lm-primary w-full my-3 justify-center'
                onPress={handleAddCloseFriends}>
                <View className='flex-row items-center justify-center'>
                  <Text className='font-inter font-normal text-[15px] text-black-9'>
                    Add
                  </Text>
                  <View className='bg-black-9 ml-2 w-[22px] h-[22px] rounded-full items-center justify-center'>
                    <Text className='font-inter font-normal text-[14px] text-lm-primary '>
                      {tempIds.length}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </ActionSheet>
  );
}

export default WhoCanSeeReel;
