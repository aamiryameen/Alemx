import React, { useCallback, useRef, useEffect } from 'react';
import { BackHandler, NativeEventSubscription } from 'react-native';
import { BottomSheetModal, BottomSheetModalProps } from '@gorhom/bottom-sheet';

function useBottomSheetBackHandler(
  bottomSheetRef: React.RefObject<BottomSheetModal | null>,
) {
  const backHandlerSubscriptionRef = useRef<NativeEventSubscription | null>(null);

  const handleSheetPositionChange = useCallback<
    NonNullable<BottomSheetModalProps['onChange']>
  >(
    (index) => {
      const isBottomSheetVisible = index >= 0;

      // Remove existing listener if sheet becomes hidden
      if (!isBottomSheetVisible && backHandlerSubscriptionRef.current) {
        backHandlerSubscriptionRef.current.remove();
        backHandlerSubscriptionRef.current = null;
        return;
      }

      // Add listener if sheet becomes visible and no listener exists
      if (isBottomSheetVisible && !backHandlerSubscriptionRef.current) {
        backHandlerSubscriptionRef.current = BackHandler.addEventListener(
          'hardwareBackPress',
          () => {
            bottomSheetRef.current?.dismiss();

            return true;
          },
        );
      }
    },
    [bottomSheetRef],
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (backHandlerSubscriptionRef.current) {
        backHandlerSubscriptionRef.current.remove();
        backHandlerSubscriptionRef.current = null;
      }
    };
  }, []);

  return { handleSheetPositionChange };
}

export default useBottomSheetBackHandler;
