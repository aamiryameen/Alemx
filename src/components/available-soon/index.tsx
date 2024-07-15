import React from 'react';
import { AnimatePresence, MotiView } from 'moti';
import TextPrimary from 'components/typography/text-primary';


interface Props {
  show: boolean;
  positionFrom: {
    top?: number;
    bottom?: number;
  };
  positionTo: {
    top?: number;
    bottom?: number;
  };
}

function AvailableSoon({ show, positionFrom, positionTo }: Props) {
  return (
    <AnimatePresence exitBeforeEnter>
      {show && (
        <MotiView
          from={{
            opacity: 0,
            ...positionFrom,
          }}
          animate={{
            opacity: 1,
            ...positionTo,
          }}
          exit={{
            opacity: 0,
            ...positionFrom,
          }}
          transition={{
            type: 'timing',
            duration: 1000,
          }}
          className='absolute w-[90%] mx-5 z-50 py-4 border border-red rounded-md'
        >
          <TextPrimary className='font-int-semibold text-center'>
            Will soon be available for you.
          </TextPrimary>
        </MotiView>
      )}
    </AnimatePresence>
  );
}

export default AvailableSoon;
