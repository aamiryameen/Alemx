import React from 'react';
import { TouchableOpacity, View, ViewProps } from 'react-native';
import { AnimatePresence } from 'moti';
import type { Asset } from 'react-native-image-picker';

import IconButton from 'components/icon-button';
import Caption from 'components/typography/caption';
import StyledFastImage from 'components/styled/fast-image';
import CameraIcon from 'assets/svgs/camera.svg';
import ProfileIcon from 'assets/svgs/profile.svg';
import GalleryIcon from 'assets/svgs/gallery.svg';


interface Props extends ViewProps {
  file?: Asset;
  showMenu: boolean;
  toggleShowMenu: () => void;
  handleChooseCameraOrGallery: (type: 'camera' | 'gallery') => void;
}

function ImagePickerContainer({
  file,
  className,
  showMenu,
  toggleShowMenu,
  handleChooseCameraOrGallery,
  ...rest
}: Props) {
  return (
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
            source={{ uri: file.uri }}
          />
        )}
        {!file && <ProfileIcon />}
      </View>
      <IconButton
        onPress={toggleShowMenu}
        className='w-8 h-8 absolute right-[-5] bottom-0 bg-primary-bg'
      >
        <CameraIcon width={12} height={12} />
      </IconButton>
      <AnimatePresence exitBeforeEnter>
        {showMenu && (
          <View className='bg-primary-bg absolute bottom-[-90px] p-3 rounded-lg border border-[#717171] w-[190px]'>
            <TouchableOpacity
              className='flex-row items-center mb-3'
              onPress={() => handleChooseCameraOrGallery('camera')}
            >
              <CameraIcon width={16} height={16} />
              <Caption className='text-sm ml-2'>
                Take a shot
              </Caption>
            </TouchableOpacity>
            <TouchableOpacity
              className='flex-row items-center'
              onPress={() => handleChooseCameraOrGallery('gallery')}
            >
              <GalleryIcon width={16} height={16} />
              <Caption className='text-sm ml-2'>
                Choose from gallery
              </Caption>
            </TouchableOpacity>
          </View>
        )}
      </AnimatePresence>
    </View>
  );
}

export default ImagePickerContainer;
