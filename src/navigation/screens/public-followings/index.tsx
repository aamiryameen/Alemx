import React, {
  useMemo,
  useState,
  useCallback,
  useDeferredValue,
} from 'react';
import { TouchableOpacity, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';

import ListEmpty from 'components/list-empty';
import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import LoadingIndicator from 'components/loading-indicator';
import useFollowings from 'services/user/use-user-followings';
import type { FollowingUser } from 'types/services/user';
import type { PublicProfileStackScreenProps } from 'types/navigation';


function PublicFollowingsScreen({ navigation, route }: PublicProfileStackScreenProps<'Followings'>) {
  const user_id = route?.params?.user_id;

  const [searchText, setSearchText] = useState('');
  const searchValue = useDeferredValue(searchText);

  const {
    data,
    isLoading,
  } = useFollowings({
    user_id,
    keyword: searchValue,
  });

  const users = useMemo(() => {
    return data?.pages?.map(i => i.data.followings).flat();
  }, [data]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const renderUser = useCallback(({ item }: { item: FollowingUser }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('Profile', {
        id: item.following_user,
      })}
      className='flex-row items-center p-3 bg-secondary-bg rounded-lg mb-3'
    >
      <UserAvatar
        source={{ uri: item.following_profile_photo! }}
        className='w-10 h-10'
        category={item?.category}
      />
      <Caption className='text-sm font-int-regular text-white ml-3'>
        {item.following_username}
      </Caption>
    </TouchableOpacity>
  ), []);

  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <View className='mx-3'>
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
      </View>
      <View className='flex-1 mt-5 px-3'>
        <FlashList
          data={users}
          renderItem={renderUser}
          estimatedItemSize={100}
          bounces={false}
          ListFooterComponent={() => isLoading ? <LoadingIndicator /> : undefined}
          ListEmptyComponent={() => isLoading ? undefined : <ListEmpty text='No users found' />}
        />
      </View>
    </SafeAreaView>
  );
}

export default PublicFollowingsScreen;
