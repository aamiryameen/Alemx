import React from 'react';
import { View } from 'react-native';
import { MotiView } from 'moti';


interface Props {
  isOnline: boolean;
}

function ChatOnlineDot({ isOnline }: Props) {
  return (
    <MotiView
      className='absolute right-1 bottom-0'
      from={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      transition={{
        type: 'timing',
        duration: 100,
      }}
      exit={{
        opacity: 0,
      }}
    >
      <View
        className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-green' : 'bg-txt-lm-tertiary'}`}
      />
    </MotiView>
  );
}

export default ChatOnlineDot;
