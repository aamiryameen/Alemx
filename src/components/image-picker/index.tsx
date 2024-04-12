import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import type { Asset } from 'react-native-image-picker';

import StyledFastImage from 'components/styled/fast-image';
import CameraIcon from '../../../assets/svgs/camera.svg';


interface Props extends TouchableOpacityProps {
  file?: Asset;
}

function ImagePickerContainer({ file, className, ...rest }: Props) {
  return (
    <TouchableOpacity
      className={`
        w-[90px] h-[90px] bg-dm-primary rounded-full overflow-hidden items-center justify-center
        ${className}
      `}
      {...rest}
    >
      {file && (
        <StyledFastImage
          className='w-full h-full'
          source={{ uri: file.uri }}
        />
      )}
      {!file && <CameraIcon />}
    </TouchableOpacity>
  );
}

export default ImagePickerContainer;
