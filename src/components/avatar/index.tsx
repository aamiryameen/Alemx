import StyledFastImage from 'components/styled/fast-image';
import React from 'react';
import { View, ViewProps } from 'react-native';
import FastImage, { Source } from 'react-native-fast-image';

const defaultAvatarSource = require('../../../assets/images/avatard.webp');


interface Props extends ViewProps {
  source?: Source | string;
  children?: React.ReactNode;
}

function Avatar({ source, className, children, ...rest }: Props) {
  return (
    <View
      className={`w-11 h-11 rounded-full overflow-hidden ${className}`}
      {...rest}
    >
      <StyledFastImage
        className='w-full h-full'
        defaultSource={defaultAvatarSource}
        resizeMode={FastImage.resizeMode.cover}
        source={source ?? defaultAvatarSource}
      />
      {children}
    </View>
  );
}

export default Avatar;
