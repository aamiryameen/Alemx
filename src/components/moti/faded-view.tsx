import React from 'react';
import { ViewProps } from 'react-native';
import { MotiView } from 'moti';
import { ANIMATE_OPACITY_PROPS } from 'lib/moti-variants';


function FadedView({ children, className, ...rest }: ViewProps) {
  return (
    <MotiView {...ANIMATE_OPACITY_PROPS} {...rest}>
      {children}
    </MotiView>
  );
}

export default FadedView;
