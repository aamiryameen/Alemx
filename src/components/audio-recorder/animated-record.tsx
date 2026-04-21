import React from 'react';
import { View } from 'react-native';

import AudioRecorderLock from './recorder-lock';
import Caption from 'components/typography/caption';
import RippleAnimation from 'components/ripple-animation';
import MicIcon from 'assets/svgs/mic.svg';
import DoubleRightIcon from 'assets/svgs/double-right.svg';


interface Props {
  recordTime: string;
}

function AnimatedRecord({ recordTime }: Props) {
  return (
    <>
      <RippleAnimation
        animateToValue={1}
      >
        <MicIcon stroke='#C11B17' className='ml-2' />
      </RippleAnimation>
      <Caption className='ml-0.5 text-sm text-txt-dm-primary flex-1'>
        {recordTime}
      </Caption>
      <View className='flex-row items-center mr-16'>
        <DoubleRightIcon />
        <Caption className='ml-1'>
          Slide to cancel
        </Caption>
      </View>
      <AudioRecorderLock />
    </>
  );
}

export default AnimatedRecord;
