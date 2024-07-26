import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';

import { showErrorToast } from 'lib/utils/toast';
import Caption from 'components/typography/caption';
import LoadingModal from 'components/modals/loading';
import useNotifications from 'services/notification/use-notifications';
import useReadNotifications from 'services/notification/use-read-notifications';
import useRemoveNotifications from 'services/notification/use-remove-notifications';
import useReadAllNotifications from 'services/notification/use-read-all-notifications';
import useRemoveAllNotifications from 'services/notification/use-remove-all-notifications';
import FilterIcon from 'assets/svgs/filter.svg';
import RemoveIcon from 'assets/svgs/remove.svg';
import CheckmarkIcon from 'assets/svgs/checkmark.svg';


interface Props {
  hasNotifications: boolean;
  hasUnreadNotifications: boolean;
  toggleHeaderMenuOpen: () => void;
  selectedNotifications: string[];
  handleClearSelectedNotifications: () => void;
}

function NotificationsHeaderMenu({
  hasNotifications,
  selectedNotifications,
  hasUnreadNotifications,
  toggleHeaderMenuOpen,
  handleClearSelectedNotifications,
}: Props) {
  const { refetch } = useNotifications();
  const hasSelectedNotifications = selectedNotifications.length > 0;

  const {
    isPending: readAllPending,
    mutate: readAllNotifications,
  } = useReadAllNotifications();

  const {
    isPending: readPending,
    mutate: readNotifications,
  } = useReadNotifications();

  const {
    isPending: removeAllPending,
    mutate: removeAllNotifications,
  } = useRemoveAllNotifications();

  const {
    isPending: removePending,
    mutate: removeNotifications,
  } = useRemoveNotifications();

  const showLoading = readAllPending || readPending || removeAllPending || removePending;

  function handleMarkAllRead() {
    toggleHeaderMenuOpen();

    readAllNotifications(undefined, {
      onSuccess: () => {
        refetch();

        Toast.show({
          type: 'success',
          text1: 'All notifications marked as read',
        });

        handleClearSelectedNotifications()
      },
      onError: (err) => {
        // @ts-ignore
        const errorMessage = err?.response?.data?.error;
        
        showErrorToast(errorMessage);
      },
    });
  }

  function handleMarkSelectedRead() {
    toggleHeaderMenuOpen();

    readNotifications(selectedNotifications, {
      onSuccess: () => {
        refetch();

        Toast.show({
          type: 'success',
          text1: 'Selected notifications marked as read',
        });

        handleClearSelectedNotifications();
      },
      onError: (err) => {
        // @ts-ignore
        const errorMessage = err?.response?.data?.error;
        
        showErrorToast(errorMessage);
      },
    });
  }

  function handleClearSelected() {
    toggleHeaderMenuOpen();

    removeNotifications(selectedNotifications, {
      onSuccess: () => {
        refetch();

        Toast.show({
          type: 'success',
          text1: 'Selected notifications are cleared',
        });

        handleClearSelectedNotifications();
      },
      onError: (err) => {
        // @ts-ignore
        const errorMessage = err?.response?.data?.error;

        showErrorToast(errorMessage);
      },
    });
  }

  function handleClearAll() {
    toggleHeaderMenuOpen();

    removeAllNotifications(undefined, {
      onSuccess: () => {
        refetch();

        Toast.show({
          type: 'success',
          text1: 'All notifications are removed',
        });

        handleClearSelectedNotifications();
      },
      onError: (err) => {
        // @ts-ignore
        const errorMessage = err?.response?.data?.error;

        showErrorToast(errorMessage);
      },
    });
  }

  return (
    <>
      {showLoading && <LoadingModal />}
      <View className='px-4 bg-[#20233A] rounded-lg border border-brdr-primary-dm'>
        <TouchableOpacity
          onPress={handleMarkAllRead}
          disabled={!hasNotifications}
          className={`flex-row items-center pb-2 pt-4 ${(!hasNotifications) && 'opacity-40'}`}
        >
          <CheckmarkIcon />
          <Caption className='text-white ml-2'>
            Mark all as read
          </Caption>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleMarkSelectedRead}
          disabled={!hasNotifications || !hasSelectedNotifications}
          className={`flex-row items-center py-2 ${(!hasNotifications || !hasSelectedNotifications) && 'opacity-40'}`}
        >
          <CheckmarkIcon />
          <Caption className='text-white ml-2'>
            Mark selected as read
          </Caption>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleClearSelected}
          disabled={!hasSelectedNotifications}
          className={`flex-row items-center py-2 ${!hasSelectedNotifications && 'opacity-40'}`}
        >
          <RemoveIcon />
          <Caption className='text-white ml-2'>
            Clear selected
          </Caption>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleClearAll}
          disabled={!hasNotifications}
          className={`flex-row items-center py-2 ${!hasNotifications && 'opacity-40'}`}
        >
          <RemoveIcon />
          <Caption className='text-white ml-2'>
            Clear all
          </Caption>
        </TouchableOpacity>
        <TouchableOpacity
          disabled
          className={`flex-row items-center pt-2 pb-4 opacity-40`}
        >
          <FilterIcon />
          <Caption className='text-white ml-2'>
            Notification settings
          </Caption>
        </TouchableOpacity>
      </View>
    </>
  );
}

export default NotificationsHeaderMenu;
