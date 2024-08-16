import React, {
  useMemo,
  useState,
  useCallback,
  useDeferredValue,
} from 'react';
import { View, ScrollView } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import ListEmpty from 'components/list-empty';
import SearchBar from 'components/ui/search-bar';
import ScreenHeader from 'components/screen-header';
import LoadingIndicator from 'components/loading-indicator';
import useSearchUsers from 'services/user/use-search-users';
import SearchedUser from 'navigation/screens/users-search/user';
import type { SearchedUserType } from 'types/services/user';


function UsersSearchScreen() {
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

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader title='Search' />
      <ScrollView
        className='flex-1'
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
      <View className='mx-3'>
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
      </View>
        <View className='mt-5'>
          <View className='flex-1 min-w-[2px] min-h-[2px] mx-5'>
            <FlashList
              data={users}
              renderItem={renderUser}
              estimatedItemSize={69}
              extraData={searchValue}
              bounces={false}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View className='w-full h-[1px] bg-[#2B2E43]' />}
              ListFooterComponent={() => isLoading ? <LoadingIndicator /> : undefined}
              ListEmptyComponent={() => (isLoading || !searchValue) ? undefined : <ListEmpty text='No users found' />}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default UsersSearchScreen;
