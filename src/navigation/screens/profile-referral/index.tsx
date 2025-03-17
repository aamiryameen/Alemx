import React, { useMemo, useState, RefObject, useCallback } from 'react';

import { Text, View, TouchableOpacity } from 'react-native';

import { FlashList } from '@shopify/flash-list';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import Clipboard from '@react-native-clipboard/clipboard';

import useUser from 'store/user';
import ReferredUser from '../user-referred';
import ListEmpty from 'components/list-empty';
import ShareLinks from 'components/shareLinks';
import SearchBar from 'components/ui/search-bar';
import LoadingIndicator from 'components/loading-indicator';
import ActionSheet from 'components/bottom-sheets/action-sheet';

import { showErrorToast } from 'lib/utils/toast';
import { IS_ANDROID } from 'lib/constants/platform';

import useReferredUsers from 'services/user/get-referred-users';
import useReferralLink from 'services/user/use-referral-link';

import type { UserReferred } from 'types/services/user';

import CloneIcon from 'assets/svgs/clone.svg';

function ProfileReferralSheet({
  sheetRef
}: {
  sheetRef: RefObject<BottomSheetModal>;
}) {
  const { data, isLoading } = useReferralLink();
  const user = useUser(state => state.user);
  const [searchText, setSearchText] = useState('');

  const referralCode = user?.ref_code;
  const referralLink = data?.data?.url;

  const {
    data: dataUsers,
    isLoading: isLoadingUsers,
    fetchNextPage,
    hasNextPage
  } = useReferredUsers();

  const users = useMemo(() => {
    return dataUsers?.pages.flatMap(page => page.data) || [];
  }, [dataUsers]);

  const handleSearchValueChange = useCallback((newValue: string) => {
    setSearchText(newValue);
  }, []);

  const handleDismissSheet = useCallback(() => {
    sheetRef.current?.dismiss();
  }, []);

  const renderUser = useCallback(
    ({ item }: { item: UserReferred }) => (
      <ReferredUser user={item} handleClose={handleDismissSheet} />
    ),
    []
  );

  const loadMoreUsers = useCallback(() => {
    if (hasNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, fetchNextPage]);

  function handleCopy() {
    if (!referralCode) {
      showErrorToast('Referral link is missing!');

      return;
    }

    Clipboard.setString(referralCode);
  }

  return (
    referralCode &&
    !isLoading && (
      <ActionSheet height='90%' ref={sheetRef} isLine>
        <View className='flex-1'>
          <Text className='text-xs font-medium text-gray-1 text-center mb-3'>
            Referral ID
          </Text>
          <View className='flex flex-row gap-3 items-center justify-center'>
            <Text className='text-[20px] font-medium  text-lm-primary'>
              {referralCode}
            </Text>
            <TouchableOpacity onPress={handleCopy}>
              <CloneIcon />
            </TouchableOpacity>
          </View>
          <View className='mt-[35px] mb-[16px]'>
            <SearchBar
              value={searchText}
              handleValueChange={handleSearchValueChange}
            />
          </View>
          <View className='flex-1 min-w-[2px] min-h-[2px] mb-[61px]'>
            {isLoadingUsers && <LoadingIndicator />}
            {users.length > 0 && (
              <FlashList
                data={users}
                renderItem={renderUser}
                estimatedItemSize={69}
                extraData={searchText}
                bounces={false}
                showsVerticalScrollIndicator={false}
                onEndReached={loadMoreUsers}
                onEndReachedThreshold={0.5}
                ListFooterComponent={() =>
                  isLoadingUsers ? <LoadingIndicator /> : undefined
                }
                ListEmptyComponent={() =>
                  !!searchText ? <ListEmpty text='No users found' /> : undefined
                }
              />
            )}
          </View>
          <View
            className={`flex-1 ${
              IS_ANDROID ? 'max-h-[120px]' : 'max-h-[150px]'
            }`}>
            <ShareLinks
              referralLink={referralLink}
              title='Send via...'
              handleCloseSheet={handleDismissSheet}
            />
          </View>
        </View>
      </ActionSheet>
    )
  );
}

export default ProfileReferralSheet;
