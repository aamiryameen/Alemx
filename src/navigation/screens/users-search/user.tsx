import React from 'react';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import Avatar from 'components/avatar';
import FadedView from 'components/moti/faded-view';
import TextPrimary from 'components/typography/text-primary';
import type { SearchedUserType } from 'types/services/user';
import type { RootStackScreenProps } from 'types/navigation';


interface Props {
  user: SearchedUserType;
}

function SearchedUser({ user }: Props) {
  const navigation = useNavigation<RootStackScreenProps<'UsersSearch'>['navigation']>();

  function handleNavigateToUser() {
    navigation.navigate('PublicProfile', {
      id: user.id,
    });
  }

  return (
    <FadedView>
      <TouchableOpacity
        onPress={handleNavigateToUser}
        className='flex-row items-center py-3'
      >
        <Avatar
          className='w-10 h-10'
          source={{ uri: user.profile_photo! }}
          circleType='default'
        />
        <TextPrimary className='ml-3'>
          {user.username}
        </TextPrimary>
      </TouchableOpacity>
    </FadedView>
  );
}

export default SearchedUser;
