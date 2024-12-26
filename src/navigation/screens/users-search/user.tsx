import React, {useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';

import useUser from 'store/user';
import UserAvatar from 'components/avatar/user';
import FadedView from 'components/moti/faded-view';
import TextPrimary from 'components/typography/text-primary';
import type {SearchedUserType} from 'types/services/user';
import type {RootStackScreenProps} from 'types/navigation';
import TextSecondary from 'components/typography/text-secondary';

interface Props {
  user: SearchedUserType;
  handleClose?: () => void;
}

function SearchedUser({user, handleClose}: Props) {
  const ownerUser = useUser(state => state.user);
  const [isOnline, setIsOnline] = useState<boolean>(false);
  const navigation =
    useNavigation<RootStackScreenProps<'UsersSearch'>['navigation']>();

  function handleNavigateToUser() {
    const userIsOwner = ownerUser?.id == user.id;

    if (userIsOwner) {
      navigation.navigate('MyProfile', {
        screen: 'Profile',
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
    handleClose && handleClose();
  }

  return (
    <FadedView>
      <TouchableOpacity
        onPress={handleNavigateToUser}
        className="flex-row items-center py-3">
        <UserAvatar
          className="w-10 h-10"
          source={{uri: user.profile_photo!}}
          category={user?.category!}
        />
        <TextPrimary className="ml-3">{user.username}</TextPrimary>
      </TouchableOpacity>
    </FadedView>
  );
}

export default SearchedUser;
