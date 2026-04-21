import React from 'react';
import { View, ViewProps } from 'react-native';
import FastImage, { Source } from 'react-native-fast-image';

import useToggle from 'hooks/useToggle';
import StyledFastImage from 'components/styled/fast-image';
import { UserCategory } from 'types/common/UserCategorization';
import { USER_CATEGORIZATION_COLORS } from 'lib/user-categorization';


interface Props extends ViewProps {
  source?: Source | undefined;
  children?: React.ReactNode;
  category: UserCategory;
}

function UserAvatar({
  source,
  className,
  children,
  category,
  ...rest
}: Props) {
  const [imageError, toggleImageError] = useToggle(false);

  return (
    <View
      className={`
        w-11 h-11 rounded-full items-center justify-center overflow-hidden
        ${className}
      `}
      style={{
        borderWidth: 3,
        borderColor: category ? USER_CATEGORIZATION_COLORS[category] : USER_CATEGORIZATION_COLORS.GRAY,
      }}
      {...rest}
    >
      <StyledFastImage
        className='w-full h-full'
        onError={toggleImageError}
        resizeMode={FastImage.resizeMode.cover}
        source={(imageError || !source) ? require('assets/images/avatard.webp') : source}
      />
      {children}
    </View>
  );
}

export default UserAvatar;
