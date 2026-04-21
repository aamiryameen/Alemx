import React, { useMemo, forwardRef, useCallback } from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import {
  BottomSheetModal,
  BottomSheetBackdropProps
} from '@gorhom/bottom-sheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import StyledSheetModal from 'components/styled/bottom-sheet';
import SheetBackrop from 'components/bottom-sheets/sheet-backdrop';
import TextPrimary from 'components/typography/text-primary';

interface Props {
  height?: number;
  onSheetClose?: () => void;
  handleSelect?: (type: 'camera' | 'gallery' | 'delete') => void;
}

const BottomSheet = forwardRef<BottomSheetModal, Props>(
  ({ height = 250, onSheetClose, handleSelect }, ref) => {
    const insets = useSafeAreaInsets();
    const sheetHeight = height + insets.bottom;
    const snapPoints = useMemo(() => [sheetHeight], [sheetHeight]);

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
        handleComponent={null}
        backdropComponent={renderBackdrop}
        className='rounded-3xl overflow-hidden'
        onDismiss={onSheetClose}
        backgroundStyle={{ backgroundColor: 'transparent' }}>
        <View className='px-3 py-4'>
          <View>
            <TouchableOpacity
              onPress={() => handleSelect('camera')}
              className='h-14 justify-center items-center bg-[#2F3142E6] rounded-t-[14px]'>
              <TextPrimary className='text-xl text-white font-medium'>
                Take a photo
              </TextPrimary>
            </TouchableOpacity>
            <View className='h-[1px] bg-gray-700 w-full' />
            <TouchableOpacity
              onPress={() => handleSelect('gallery')}
              className='h-14 justify-center items-center bg-[#2F3142E6]'>
              <TextPrimary className='text-xl text-white font-medium'>
                Choose from gallery
              </TextPrimary>
            </TouchableOpacity>
            <View className='h-[1px]  bg-gray-700 w-full' />
            <TouchableOpacity
              onPress={() => handleSelect('delete')}
              className='h-14 justify-center items-center bg-[#2F3142E6] rounded-b-[14px] '>
              <TextPrimary className='text-xl text-white font-medium'>
                Delete
              </TextPrimary>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            onPress={() => onSheetClose?.()}
            className='h-14 justify-center items-center bg-[#2F3142E6] rounded-[14px] mt-3 '>
            <TextPrimary className='text-xl text-white font-semibold'>
              Cancel
            </TextPrimary>
          </TouchableOpacity>
        </View>
      </StyledSheetModal>
    );
  }
);

export default BottomSheet;
