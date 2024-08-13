import React, { useCallback, useRef } from 'react';
import { TouchableOpacity, View, ViewProps } from 'react-native';
import { BottomSheetModal } from '@gorhom/bottom-sheet';
import type { Asset } from 'react-native-image-picker';

import IconButton from 'components/icon-button';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import ActionSheet from 'components/bottom-sheets/action-sheet';
import CameraIcon from 'assets/svgs/camera.svg';
import ProfileIcon from 'assets/svgs/profile.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';


interface Props extends ViewProps {
  file?: Asset | string;
  handleChooseCameraOrGallery: (type: 'camera' | 'gallery') => void;
}

function ImagePickerContainer({
  file,
  className,
  handleChooseCameraOrGallery,
  ...rest
}: Props) {
  const ref = useRef<BottomSheetModal>(null);

  const handleSheetPresent = useCallback(() => {
    ref.current?.present();
  }, []);

  const handleSheetDismiss = useCallback(() => {
    ref.current?.dismiss();
  }, []);

  function handleSheetItemPress(type: 'camera' | 'gallery') {
    handleSheetDismiss();
    handleChooseCameraOrGallery(type);
  }

  return (
    <>
      <View
        className={`
          w-20 h-20 bg-[#443B49] rounded-full items-center justify-center z-50
          ${className}
        `}
        {...rest}
      >
        <View className='w-full h-full rounded-full items-center justify-center overflow-hidden'>
          {file && (
            <StyledFastImage
              className='w-full h-full'
              source={{ uri: typeof file === 'string' ? file : file.uri }}
            />
          )}
          {!file && <ProfileIcon />}
        </View>
        <IconButton
          onPress={handleSheetPresent}
          className='w-8 h-8 absolute right-[-5] bottom-0 bg-primary-bg'
        >
          <CameraIcon width={12} height={12} />
        </IconButton>
      </View>
      <ActionSheet
        ref={ref}
        height={170}
        title='Choose'
      >
        <>
          <TouchableOpacity
            className='flex-row items-center mt-6 mb-3'
            onPress={() => handleSheetItemPress('camera')}
          >
            <CameraIcon width={20} height={20} />
            <TextPrimary className='ml-3'>
              Take a shot
            </TextPrimary>
          </TouchableOpacity>
          <TouchableOpacity
            className='flex-row items-center mt-3'
            onPress={() => handleSheetItemPress('gallery')}
          >
            <GalleryIcon width={20} height={20} />
            <TextPrimary className='ml-3'>
              Choose from gallery
            </TextPrimary>
          </TouchableOpacity>
        </>
      </ActionSheet>
    </>
  );
}

export default ImagePickerContainer;
