import React from 'react';
import { View, ViewProps } from 'react-native';
import FastImage from 'react-native-fast-image';
import StyledFastImage from 'components/styled/fast-image';

const defaultAvatarSource = require('../../../assets/images/avatar.png');


interface Props extends ViewProps {
  source?: string;
}

function Avatar({ source, className, ...rest }: Props) {
  return (
    <View
      className={`w-11 h-11 rounded-full overflow-hidden ${className}`}
      {...rest}
    >
      <StyledFastImage
        className='w-full h-full'
        defaultSource={defaultAvatarSource}
        resizeMode={FastImage.resizeMode.cover}
        source={source ? { uri: source } : defaultAvatarSource}
      />
    </View>
  );
}

export default Avatar;
