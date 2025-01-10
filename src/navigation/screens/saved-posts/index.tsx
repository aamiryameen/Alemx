import React, { useMemo, useState, useCallback, useRef } from 'react';
import {
  TouchableOpacity,
  View,
  findNodeHandle,
  UIManager,
  Text,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Portal } from '@gorhom/portal';

import ListEmpty from 'components/list-empty';
import UserAvatar from 'components/avatar/user';
import SearchBar from 'components/ui/search-bar';
import Caption from 'components/typography/caption';
import useMyFollowers from 'services/user/use-my-followers';
import LoadingIndicator from 'components/loading-indicator';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import PointsIcon from 'assets/svgs/points.svg';
import MoneyIcon from 'assets/svgs/money.svg';
import MessageIcon from 'assets/svgs/message.svg';
import FlagIcon from 'assets/svgs/flag.svg';
import HideIcon from 'assets/svgs/hide.svg';
import TrashIcon from 'assets/svgs/trash.svg';
import ShareIcon from 'assets/svgs/share-story.svg';
import BLockIcon from 'assets/svgs/cancel.svg';
import { CompositeScreenProps } from '@react-navigation/native';
import {
  MyProfileStackScreenProps,
  RootStackScreenProps,
} from 'types/navigation';
import ScreenHeader from 'components/screen-header';
import ProfilePosts from 'components/profile-posts';
import useUser from 'store/user';
import { ScrollView } from 'react-native-gesture-handler';

type ScreenProps = CompositeScreenProps<
  RootStackScreenProps<'MyProfile'>,
  MyProfileStackScreenProps<'MyFollowers'>
>;

function SavedPostsScreen({ navigation }: ScreenProps) {
  const [searchText, setSearchText] = useState('');
  const user = useUser(state => state.user);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  return (
    <SafeAreaView className="flex-1" edges={['bottom']}>
      <ScreenHeader
        title="Saved posts"
        customHandle={() => navigation.goBack()}
      />
      <ScrollView className="mt-4 px-4">
        <SearchBar
          value={searchText}
          handleValueChange={handleSearchValueChange}
        />
        <View className="mt-4">
          <ProfilePosts user={user} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default SavedPostsScreen;
