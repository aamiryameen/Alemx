import React from 'react';
import { View, ViewProps } from 'react-native';
import FastImage, { Source } from 'react-native-fast-image';

import useToggle from 'hooks/useToggle';
import StyledFastImage from 'components/styled/fast-image';

const defaultAvatarSource = require('assets/images/avatard.webp');


interface Props extends ViewProps {
  source?: Source | undefined;
  children?: React.ReactNode;
}

function Avatar({
  source,
  className,
  children,
  ...rest
}: Props) {
  const [imageError, toggleImageError] = useToggle(false);

  return (
    <View
      className={`
        w-11 h-11 rounded-full items-center justify-center overflow-hidden
        ${className}
      `}
      {...rest}
    >
      <StyledFastImage
        className='w-full h-full'
        onError={toggleImageError}
        defaultSource={defaultAvatarSource}
        resizeMode={FastImage.resizeMode.cover}
        source={(imageError || !source) ? defaultAvatarSource : source}
      />
      {children}
    </View>
  );
}

export default Avatar;
