import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';

import UserAvatar from 'components/avatar/user';
import { UserCategory } from 'types/common/UserCategorization';
import { USER_CATEGORIZATION_COLORS } from 'lib/user-categorization';


interface Props extends TouchableOpacityProps {
  category: UserCategory;
  imageUrl: string | undefined;
}

function ProfileScreenAvatar({
  category,
  imageUrl,
  className,
  ...rest
}: Props) {
  return (
    <TouchableOpacity
      disabled={!imageUrl}
      className={`w-[86px] h-[86px] self-center ${className}`}
      {...rest}
    >
      <UserAvatar
        category={category}
        className='w-full h-full self-center'
        source={{ uri: imageUrl }}
        style={{
          borderWidth: 4,
          borderColor: category ? USER_CATEGORIZATION_COLORS[category] : USER_CATEGORIZATION_COLORS.GRAY,
        }}
      />
    </TouchableOpacity>
  );
}

export default ProfileScreenAvatar;
