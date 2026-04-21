import React from 'react';
import { TouchableOpacity, View, ViewProps } from 'react-native';

import Caption from 'components/typography/caption';


interface Props extends ViewProps {
  disabled?: boolean;
  handleResend: () => void;
}

function OTPResend({
  className,
  handleResend,
  disabled = false,
  ...rest
}: Props) {
  return (
    <View className={className} {...rest}>
      <Caption className='text-sm'>
        Didn't receive the code ?
      </Caption>
      <TouchableOpacity
        disabled={disabled}
        onPress={handleResend}
      >
        <Caption className='text-sm text-red'>
          Send again
        </Caption>
      </TouchableOpacity>
    </View>
  );
}

export default OTPResend;
