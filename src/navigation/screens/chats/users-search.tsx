import React, { useCallback, useMemo } from 'react';
import { View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import ListEmpty from 'components/list-empty';
import useSearchUsers from 'services/user/use-search-users';
import LoadingIndicator from 'components/loading-indicator';
import SearchedUser from 'navigation/screens/users-search/user';
import type { SearchedUserType } from 'types/services/user';


interface Props {
  searchText: string;
}

function ChatsUsersSearch({ searchText }: Props) {
  const {
    data,
    isLoading,
  } = useSearchUsers(searchText);

  const users = useMemo(() => {
    return data?.pages?.map(i => i.data.users).flat();
  }, [data]);

  const renderUser = useCallback(({ item }: { item: SearchedUserType }) => (
    <SearchedUser user={item} isChatScreen />
  ), []);

  return (
    <>
      <View className='flex-1 min-w-[2px] min-h-[2px] mx-5'>
        <FlashList
          data={users}
          renderItem={renderUser}
          estimatedItemSize={69}
          extraData={searchText}
          bounces={false}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View className='w-full h-[1px] bg-[#2B2E43]' />}
          ListFooterComponent={() => isLoading ? <LoadingIndicator /> : undefined}
          ListEmptyComponent={() => (isLoading || !searchText) ? undefined : <ListEmpty text='No users found' />}
        />
      </View>
    </>
  );
}

export default ChatsUsersSearch;
