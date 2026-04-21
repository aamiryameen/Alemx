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
import PersonIcon from 'assets/svgs/person.svg';
import ActionSheetScroll from 'components/bottom-sheets/action-sheet-scroll';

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
    hasNextPage,
    isFetchingNextPage
  } = useReferredUsers();

  const users = useMemo(() => {
    const allUsers = dataUsers?.pages.flatMap(page => page.data) || [];
    if (!searchText.trim()) return allUsers;

    return allUsers.filter(
      user =>
        user.username?.toLowerCase().includes(searchText.toLowerCase()) ||
        user.nickname?.toLowerCase().includes(searchText.toLowerCase())
    );
  }, [dataUsers, searchText]);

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
    [handleDismissSheet]
  );

  const loadMoreUsers = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, fetchNextPage, isFetchingNextPage]);

  const keyExtractor = useCallback((item: UserReferred, index: number) => item.user_id?.toString() || index.toString(), []);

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
      <ActionSheetScroll
        height={users.length > 0 ? '90%' : '70%'}
        ref={sheetRef}
        isLine
        showCloseIcon={true}
        enablePanDownToClose={false}
        enableOverDrag={false}
        enableHandlePanningGesture={false}
        enableContentPanningGesture={false}>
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
          <View className='flex-1 min-w-[2px] min-h-[2px] mb-3'>
            {isLoadingUsers && users.length === 0 && <LoadingIndicator />}
            {users.length ? (
              <FlashList
                data={users}
                renderItem={renderUser}
                keyExtractor={keyExtractor}
                estimatedItemSize={69}
                extraData={searchText}
                bounces={true}
                showsVerticalScrollIndicator={true}
                onEndReached={loadMoreUsers}
                onEndReachedThreshold={0.3}
                removeClippedSubviews={false}
                disableIntervalMomentum={true}
                decelerationRate="fast"
                maintainVisibleContentPosition={{
                  minIndexForVisible: 0,
                }}
                getItemType={() => 'user'}
                ListFooterComponent={() =>
                  isFetchingNextPage ? <LoadingIndicator /> : null
                }
                ListEmptyComponent={() =>
                  !!searchText ? <ListEmpty text='No users found' /> : null
                }
              />
            ) : (
              <View className='flex-col justify-center items-center mt-[42px] px-[40px]'>
                <PersonIcon />
                <Text className='font-sans font-normal text-sm text-gray-20 mt-3'>
                  No referral users yet
                </Text>
                <Text className='font-sans font-normal text-sm text-gray-20 text-center mt-3'>
                  Users who signed up with your referral link will appear here.
                  Share your link to invite more!
                </Text>
              </View>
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
      </ActionSheetScroll>
    )
  );
}

export default ProfileReferralSheet;
