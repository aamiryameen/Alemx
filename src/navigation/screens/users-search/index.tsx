import React, {
  useMemo,
  useState,
  useCallback,
  useDeferredValue,
} from 'react';
import {
  View,
  TextInput,
  ScrollView,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { AnimatePresence, MotiView } from 'moti';
import { SafeAreaView } from 'react-native-safe-area-context';

import IconButton from 'components/icon-button';
import FadedView from 'components/moti/faded-view';
import useSearchUsers from 'services/user/use-search-users';
import SearchedUser from 'navigation/screens/users-search/user';
import TextSecondary from 'components/typography/text-secondary';
import type { SearchedUserType } from 'types/services/user';
import type { RootStackScreenProps } from 'types/navigation';
import ClearIcon from 'assets/svgs/close.svg';
import SearchIcon from 'assets/svgs/search.svg';
import BackIcon from 'assets/svgs/arrow-left.svg';


function UsersSearchScreen({ navigation }: RootStackScreenProps<'UsersSearch'>) {
  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);

  const {
    data,
    isLoading,
  } = useSearchUsers(searchValue);

  const users = useMemo(() => {
    return data?.pages?.map(i => i.data.users).flat();
  }, [data]);

  const renderUser = useCallback(({ item }: { item: SearchedUserType }) => (
    <SearchedUser user={item} />
  ), []);

  function handleClear() {
    setSearchText('');
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScrollView className='flex-1'>
        <View className='flex-row px-3 pt-5'>
          <IconButton onPress={navigation.goBack}>
            <BackIcon width={24} height={24} />
          </IconButton>
          <View
            className={`
              flex-1 flex-row items-center border border-[#2B2E43] rounded-lg px-3 ml-2
              ${!!searchText && 'border-secondary'}
            `}
          >
            <SearchIcon />
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              className='flex-1 text-sm font-int-medium text-white px-2'
            />
            <AnimatePresence exitBeforeEnter>
              {!!searchText && (
                <MotiView
                  from={{
                    opacity: 0,
                    right: -3,
                  }}
                  animate={{
                    opacity: 1,
                    right: 0,
                  }}
                  exit={{
                    opacity: 0,
                    right: -3,
                  }}
                >
                  <IconButton onPress={handleClear}>
                    <ClearIcon />
                  </IconButton>
                </MotiView>
              )}
            </AnimatePresence>
          </View>
        </View>
        <View className='mt-5'>
          {users && users.length > 0 && (
            <View className='flex-1 mx-5'>
              <FlashList
                data={users}
                renderItem={renderUser}
                estimatedItemSize={69}
                extraData={searchValue}
                ItemSeparatorComponent={() => <View className='w-full h-[1px] bg-[#2B2E43]' />}
              />
            </View>
          )}
          <AnimatePresence exitBeforeEnter>
            {!isLoading && users?.length === 0 && !!searchText && (
              <FadedView>
                <TextSecondary className='text-center'>
                  No users found
                </TextSecondary>
              </FadedView>
            )}
          </AnimatePresence>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default UsersSearchScreen;
