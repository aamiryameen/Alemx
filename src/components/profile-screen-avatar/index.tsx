import React from 'react';
import { TouchableOpacity, TouchableOpacityProps } from 'react-native';
import Avatar from 'components/avatar';


interface Props extends TouchableOpacityProps {
  imageUrl: string | undefined;
}

function ProfileScreenAvatar({imageUrl, className, ...rest }: Props) {
  return (
    <TouchableOpacity
      disabled={!imageUrl}
      className={`w-[86px] h-[86px] self-center ${className}`}
      {...rest}
    >
      <Avatar
        className='w-full h-full self-center'
        source={{ uri: imageUrl }}
        circleType='default'
      />
    </TouchableOpacity>
  );
}

export default ProfileScreenAvatar;
