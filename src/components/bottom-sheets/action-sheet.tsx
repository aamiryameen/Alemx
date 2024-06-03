import React, {
  useMemo,
  forwardRef,
  useCallback,
  ForwardedRef,
} from 'react';
import { View } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from 'lib/colors';
import IconButton from 'components/icon-button';
import Headline from 'components/typography/headline';
import StyledSheetModal from 'components/styled/bottom-sheet';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import useBottomSheetBackHandler from 'hooks/useBottomSheetBackHandler';
import ArrowLeftIcon from '../../../assets/svgs/arrow-left.svg';


interface Props {
  height: number;
  children: React.ReactNode;
  title: string;
}

function ActionSheet({ children, height, title }: Props, ref: ForwardedRef<BottomSheetModal>) {
  const snapPoints = useMemo(() => [height], [height]);

  const { handleSheetPositionChange } = useBottomSheetBackHandler(
    ref as React.RefObject<BottomSheetModal | null>
  );

  const renderBackdrop = useCallback((props: BottomSheetBackdropProps) => (
    <SheetBackrop {...props} />
  ), []);

  const handleCloseSheet = useCallback(() => {
    (ref as React.RefObject<BottomSheetModal | null>).current?.dismiss();
  }, []);

  return (
    <StyledSheetModal
      ref={ref}
      index={0}
      enablePanDownToClose
      snapPoints={snapPoints}
      handleComponent={null}
      backdropComponent={renderBackdrop}
      onChange={handleSheetPositionChange}
      className='rounded-3xl overflow-hidden'
      backgroundStyle={{ backgroundColor: COLORS.primaryBg }}
    >
      <SafeAreaView className='flex-1 px-5 py-6' edges={['bottom']}>
        <View className='flex-row items-center relative py-1'>
          <IconButton onPress={handleCloseSheet} className='absolute left-0 top-2 z-50'>
            <ArrowLeftIcon />
          </IconButton>
          <Headline className='flex-1 text-center font-sf-semibold'>
            {title}
          </Headline>
        </View>
        {children}
      </SafeAreaView>
    </StyledSheetModal>
  );
}

export default forwardRef(ActionSheet);
