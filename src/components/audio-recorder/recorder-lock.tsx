import React, { memo, useEffect, useRef } from 'react';
import { Animated } from 'react-native';

import UnlockIcon from 'assets/svgs/unlock.svg';
import DoubleRightIcon from 'assets/svgs/double-right.svg';


function AudioRecorderLock() {
  const jumpAnim = useRef(new Animated.Value(0)).current;
  const growAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(jumpAnim, {
            toValue: -10,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(jumpAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(growAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(growAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [jumpAnim, growAnim]);

  return (
    <Animated.View
      className='absolute top-[-95px] right-[-20px] rounded-[64px] bg-[#20233A] w-[50px] h-[148px] flex items-center pt-3'
      style={{
        transform: [
          { translateY: jumpAnim },
          { scale: growAnim },
        ],
      }}
    >
      <UnlockIcon className='mb-2' />
      <DoubleRightIcon className='rotate-[90deg]' />
    </Animated.View>
  );
}

export default memo(AudioRecorderLock);
