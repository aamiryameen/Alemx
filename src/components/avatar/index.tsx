import React from 'react';
import { View, ViewProps } from 'react-native';
import FastImage, { Source } from 'react-native-fast-image';

import useToggle from 'hooks/useToggle';
import StyledFastImage from 'components/styled/fast-image';

const defaultAvatarSource = require('assets/images/avatard.webp');


type CircleType = 'default' | 'kyc_verified' | 'influencer' | 'inteam';

interface Props extends ViewProps {
  source?: Source | string;
  children?: React.ReactNode;
  circleType?: CircleType;
}

function Avatar({
  source,
  className,
  children,
  circleType,
  ...rest
}: Props) {
  const [imageError, toggleImageError] = useToggle(false);

  const isSourceString = typeof source === 'string';
  const hasImageSource = isSourceString ? !!source : !!source?.uri;  

  return (
    <View
      className={`
        w-11 h-11 rounded-full items-center justify-center overflow-hidden
        ${!!circleType && 'border-2 border-gray-400'}
        ${className}
      `}
      {...rest}
    >
      <StyledFastImage
        className='w-full h-full'
        onError={toggleImageError}
        defaultSource={defaultAvatarSource}
        resizeMode={FastImage.resizeMode.cover}
        source={(imageError || !hasImageSource) ? defaultAvatarSource : source}
      />
      {children}
    </View>
  );
}

export default Avatar;
