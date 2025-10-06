import React, { useMemo, forwardRef, useCallback, ForwardedRef } from 'react';
import { View } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdropProps
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS } from 'lib/colors';
import StyledSheetModal from 'components/styled/bottom-sheet';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import useBottomSheetBackHandler from 'hooks/useBottomSheetBackHandler';

interface Props {
  height: number | string;
  children: React.ReactNode;
  onSheetClose?: () => void;
}

function MenuSheet(
  { children, height, onSheetClose }: Props,
  ref: ForwardedRef<BottomSheetModal>
) {
  const insets = useSafeAreaInsets();
  const sheetHeight =
    typeof height === 'number' ? height + insets.bottom + 20 : height;
  const snapPoints = useMemo(() => [sheetHeight], [sheetHeight]);

  const { handleSheetPositionChange } = useBottomSheetBackHandler(
    ref as React.RefObject<BottomSheetModal | null>
  );

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => <SheetBackrop {...props} />,
    []
  );

  return (
    <StyledSheetModal
      ref={ref}
      index={0}
      enablePanDownToClose
      snapPoints={snapPoints}
      backdropComponent={renderBackdrop}
      onChange={handleSheetPositionChange}
      onDismiss={onSheetClose}
      className='rounded-3xl overflow-hidden'
      backgroundStyle={{ backgroundColor: COLORS.primaryBg }}>
      <BottomSheetView className='flex-1 gap-5 px-5 pt-5'>{children}</BottomSheetView>
    </StyledSheetModal>
  );
}

export default forwardRef(MenuSheet);
