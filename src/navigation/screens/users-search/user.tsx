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
  isRef?: boolean;
  handleClose?: () => void;
}

function SearchedUser({user, isRef = false, handleClose}: Props) {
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

  return isRef ? (
    <FadedView>
      <TouchableOpacity
        onPress={handleNavigateToUser}
        className="flex-row items-center bg-dm-primary border border-gray-2 rounded-lg py-3 px-4 mb-2">
        <View className="relative">
          <UserAvatar
            className="w-10 h-10"
            source={{uri: user.profile_photo!}}
            category={user?.category!}
          />
          <View
            className={`w-[10px] h-[10px] absolute bottom-0 right-0 min-w-[10px] min-h-[10px] ${
              isOnline ? 'bg-green-1' : 'bg-gray-4'
            } rounded-full`}
          />
        </View>

        <View className="ml-2">
          <TextPrimary className="text-sm font-light">
            {user.username}
          </TextPrimary>
          <TextSecondary className="text-xs font-normal text-gray-3">
            Registered: 01-01-2024
          </TextSecondary>
        </View>
      </TouchableOpacity>
    </FadedView>
  ) : (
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
