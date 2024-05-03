import React, { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import useUser from 'store/user';
import { deleteAccount, logout } from 'services/user';
import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import { showErrorToast } from 'lib/utils/toast';
import LoadingModal from 'components/modals/loading';
import { clearUserCredentials } from 'lib/utils/user';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import TextPrimary from 'components/typography/text-primary';


type SheetType = 'delete' | 'logout';

function DeleteOrLogout() {
  const sheetRef = useRef<BottomSheetModal>(null);
  const [sheetType, setSheetType] = useState<SheetType | null>(null);

  const setUser = useUser(state => state.setUser);
  const [loggingOut, toggleLoggingOut] = useToggle(false);

  const handleOpenSheet = useCallback((type: SheetType) => {
    setSheetType(type);
    sheetRef.current?.present();
  }, []);

  const handleCloseSheet = useCallback(() => {
    setSheetType(null);
    sheetRef.current?.dismiss();
  }, []);

  async function handleConfirm() {
    handleCloseSheet();
    const actionFunc = sheetType === 'delete' ? deleteAccount : logout;

    try {
      await actionFunc();
      clearUserCredentials();
  
      toggleLoggingOut();

      setUser(null);
    } catch {
      showErrorToast();
      toggleLoggingOut();
    }
  }

//   async function handleLogout() {
//     toggleLoggingOut();

//     try {
//       await logout();
//       clearUserCredentials();

//       toggleLoggingOut();

//       setUser(null);
//     } catch {
//       showErrorToast();
//       toggleLoggingOut();
//     }
//   }

  return (
    <>
      {loggingOut && <LoadingModal />}
      <View className='flex-row space-x-2 mt-3'>
        <Button
          className='flex-1'
          variant='error'
          onPress={() => handleOpenSheet('logout')}
        >
          Log Out
        </Button>
        <Button
          className='flex-1'
          variant='error'
          onPress={() => handleOpenSheet('delete')}
        >
          Delete Account
        </Button>
      </View>
      <ActionSheet
        ref={sheetRef}
        height={240}
        title={sheetType === 'delete' ? 'Delete' : 'Log out'}
      >
        <TextPrimary className='text-center mt-8 mb-5'>
          Are you sure want to continue ?
        </TextPrimary>
        <View className='flex-row space-x-2'>
          <Button
            onPress={handleCloseSheet}
            className='flex-1 max-h-[48px]'
            variant='primary-outlined'
          >
            Cancel
          </Button>
          <Button
            onPress={handleConfirm}
            className='flex-1 max-h-[48px]'
            variant='error'
          >
            Confirm
          </Button>
        </View>
      </ActionSheet>
    </>
  );
}

export default DeleteOrLogout;
