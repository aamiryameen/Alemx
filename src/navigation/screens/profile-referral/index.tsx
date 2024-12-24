import React, {RefObject, useCallback, useMemo, useState} from 'react';
import useUser from 'store/user';
import useQRLink from 'services/user/use-qr-link';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import {Text, View, TextInput} from 'react-native';
import ShareLinks from 'components/shareLinks';
import {BottomSheetModalMethods} from '@gorhom/bottom-sheet/lib/typescript/types';
import CloneIcon from 'assets/svgs/clone.svg';
import {TouchableOpacity} from 'react-native-gesture-handler';
import Clipboard from '@react-native-clipboard/clipboard';
import {showErrorToast} from 'lib/utils/toast';
import SearchBar from 'components/ui/search-bar';
import LoadingIndicator from 'components/loading-indicator';
import {FlashList} from '@shopify/flash-list';
import useSearchUsers from 'services/user/use-search-users';
import useSavedSearchResults from 'services/user/use-saved-search';
import {SAVED_SEARCH_USERS_LIMIT} from 'lib/constants/pagination';
import SearchedUser from '../users-search/user';
import {SearchedUserType} from 'types/services/user';
import ListEmpty from 'components/list-empty';

const ProfileReferral = ({
  sheetRef,
}: {
  sheetRef: RefObject<BottomSheetModalMethods>;
}) => {
  const {data, isLoading} = useQRLink();
  const user = useUser(state => state.user);
  const referralLink = data?.data?.link.match(/\/([^/]+)$/)?.[1];
  const [searchText, setSearchText] = useState<string>('');

  const {data: savedUsersData, isLoading: savedUsersLoading} =
    useSavedSearchResults();

  const {data: searchedUsersData, isLoading: usersLoading} =
    useSearchUsers(searchText);

  const users = useMemo(() => {
    if (!!searchText) {
      return searchedUsersData?.pages?.map(i => i.data.users).flat();
    } else {
      return savedUsersData?.data.users.slice(0, SAVED_SEARCH_USERS_LIMIT);
    }
  }, [searchedUsersData, savedUsersData, searchText, SAVED_SEARCH_USERS_LIMIT]);

  const handleCopy = () => {
    if (!referralLink) {
      showErrorToast('Referral link is missing!');
      return;
    }

    Clipboard.setString(referralLink);
  };

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleCloseWindow = () => {
    if (sheetRef.current) {
      sheetRef.current.dismiss();
    }
  };

  const renderUser = useCallback(
    ({item}: {item: SearchedUserType}) => (
      <SearchedUser user={item} isRef handleClose={handleCloseWindow} />
    ),
    [],
  );

  return (
    data?.data?.link &&
    !isLoading && (
      <ActionSheet height="90%" ref={sheetRef} isLine>
        <View className="flex-1">
          <Text className="text-xs font-medium text-gray-1 text-center mb-3">
            Referral ID
          </Text>
          <View className="flex flex-row gap-3 items-center justify-center">
            <Text className="text-[20px] font-medium  text-lm-primary">
              {referralLink}
            </Text>
            <TouchableOpacity onPress={handleCopy}>
              <CloneIcon />
            </TouchableOpacity>
          </View>
          <View className="mt-[35px] mb-[16px]">
            <SearchBar
              value={searchText}
              handleValueChange={handleSearchValueChange}
            />
          </View>
          <View className="flex-1 min-w-[2px] min-h-[2px] mb-[61px]">
            {isLoading && <LoadingIndicator />}
            {users && (
              <FlashList
                data={users}
                renderItem={renderUser}
                estimatedItemSize={69}
                extraData={searchText}
                bounces={false}
                showsVerticalScrollIndicator={false}
                ListFooterComponent={() =>
                  isLoading ? <LoadingIndicator /> : undefined
                }
                ListEmptyComponent={() =>
                  !!searchText ? <ListEmpty text="No users found" /> : undefined
                }
              />
            )}
          </View>
          <View className="flex-1 max-h-[120px]">
            <ShareLinks
              referralLink={referralLink}
              title="Send via..."
              gapInside={11}
            />
          </View>
        </View>
      </ActionSheet>
    )
  );
};

export default ProfileReferral;
