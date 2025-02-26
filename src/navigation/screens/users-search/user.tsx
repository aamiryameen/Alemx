import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import useUser from 'store/user';
import SDK from 'lib/mirrorfly-sdk';
import UserAvatar from 'components/avatar/user';
import FadedView from 'components/moti/faded-view';
import TextPrimary from 'components/typography/text-primary';
import type { SearchedUserType } from 'types/services/user';
import type { RootStackScreenProps } from 'types/navigation';


interface Props {
  user: SearchedUserType;
  isChatScreen?: boolean;
}

function SearchedUser({ user, isChatScreen = false }: Props) {
  const ownerUser = useUser(state => state.user);
  const navigation = useNavigation<RootStackScreenProps<'UsersSearch'>['navigation']>();

  function handleNavigateToUser() {
    const userIsOwner = ownerUser?.user_id == user.id;

    if (userIsOwner) {
      // @ts-ignore
      navigation.navigate('MyProfile', {
        screen: 'Profile',
      });

      return;
    }

    if (!userIsOwner && isChatScreen) {
      const userJidData = SDK.getJid(user.id);

      const userJid = userJidData?.userJid || '';
  
      // @ts-ignore
      navigation.navigate('Messages', {
        userId: user.id,
        chatUser: userJid,
      });
    } else {
      navigation.navigate('PublicProfile', {
        screen: 'Profile',
        params: {
          id: user.id,
          save: true,
        },
      });
    }
  }

  return (
    <FadedView>
      <TouchableOpacity
        onPress={handleNavigateToUser}
        className='flex-row items-center py-3'
      >
        <UserAvatar
          className='w-10 h-10'
          source={{ uri: user.profile_photo! }}
          category={user?.category!}
        />
        <TextPrimary className='ml-3'>
          {user.username}
        </TextPrimary>
      </TouchableOpacity>
    </FadedView>
  );
}

export default SearchedUser;

