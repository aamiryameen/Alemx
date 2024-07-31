import React from 'react';
import { View } from 'react-native';

import TextLink from 'components/typography/text-link';
import TextSecondary from 'components/typography/text-secondary';


function AuthFooter() {
  return (
    <View className='flex-row items-center justify-center mt-8 mb-2'>
      <TextSecondary className='text-xs'>
        By proceeding you agree with our
      </TextSecondary>
      <TextLink className='text-xs font-int-regular ml-1 text-txt-dm-secondary underline'>
        Terms & Conditions
      </TextLink>
    </View>
  );
}

export default AuthFooter;
