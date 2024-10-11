import React, {
  useRef,
  useState,
  useCallback,
} from 'react';
import { View } from 'react-native';
// import { useMMKVBoolean } from 'react-native-mmkv';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
// import { CommonActions, useNavigation } from '@react-navigation/native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

import useUser from 'store/user';
import Button from 'components/button';
import useToggle from 'hooks/useToggle';
import { showErrorToast } from 'lib/utils/toast';
// import { StorageConfig } from 'lib/config/storage';
import LoadingModal from 'components/modals/loading';
import { deleteAccount, logout } from 'services/user';
import { clearUserCredentials } from 'lib/utils/user';
import TextPrimary from 'components/typography/text-primary';
import { clearGoogleCredentials } from 'lib/utils/google-auth';
import ActionSheet from 'components/bottom-sheets/action-sheet';
// import { DeleteEnrollment } from '@yeomessaging/yeo-react-native-cfr-sdk/src';


type SheetType = 'delete' | 'logout';

function DeleteOrLogout() {
  // const navigation = useNavigation();
  const sheetRef = useRef<BottomSheetModal>(null);
  const [sheetType, setSheetType] = useState<SheetType | null>(null);
  // const [_, setFaceEnrolled] = useMMKVBoolean(StorageConfig.faceEnrolled);

  const setUser = useUser(state => state.setUser);
  const [isPending, toggleIsPending] = useToggle(false);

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
    toggleIsPending();

    const actionFunc = sheetType === 'delete' ? deleteAccount : logout;

    try {
      await actionFunc();

      const isSignedWithGoogle = await GoogleSignin.isSignedIn();

      if (isSignedWithGoogle) {
        await clearGoogleCredentials();
      }

      clearUserCredentials();
      toggleIsPending();

      // DeleteEnrollment();
      // setFaceEnrolled(false);

      setUser(null);

      // navigation.dispatch(
      //   CommonActions.reset({
      //     index: 0,
      //     routes: [
      //       {
      //         name: 'AuthStack',
      //       },
      //     ],
      //   })
      // );
    } catch {
      showErrorToast();
      toggleIsPending();
    }
  }

  return (
    <>
      {isPending && <LoadingModal />}
      <View className='flex-row space-x-2 mt-3'>
        <Button
          className='flex-1'
          variant='error'
          size='small'
          onPress={() => handleOpenSheet('logout')}
        >
          Log Out
        </Button>
        <Button
          className='flex-1'
          variant='error'
          size='small'
          onPress={() => handleOpenSheet('delete')}
        >
          Delete Account
        </Button>
      </View>
      <ActionSheet
        ref={sheetRef}
        height={200}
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
            size='small'
          >
            Cancel
          </Button>
          <Button
            onPress={handleConfirm}
            className='flex-1 max-h-[48px]'
            variant='error'
            size='small'
          >
            Confirm
          </Button>
        </View>
      </ActionSheet>
    </>
  );
}

export default DeleteOrLogout;
