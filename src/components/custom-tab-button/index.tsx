import React, { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';
import { AnimatePresence, MotiView } from 'moti';
import TextPrimary from 'components/typography/text-primary';


interface Props {
  Icon: React.ReactNode;
  title: string;
}

function CustomTabButton({ Icon, title }: Props) {
  const [showSoonMessage, setShowSoonMessage] = useState(false);

  useEffect(() => {
    if (!showSoonMessage) return;

    const timeout = setTimeout(() => {
      setShowSoonMessage(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [showSoonMessage]);

  return (
    <>
      <Pressable className='items-center justify-center w-20' onPress={() => setShowSoonMessage(true)}>
        {Icon}
        <Text className='text-xs font-sf-semibold mt-2'>
          {title}
        </Text>
      </Pressable>
      <AnimatePresence exitBeforeEnter>
        {showSoonMessage && (
          <MotiView
            from={{
              opacity: 0,
              bottom: -40
            }}
            animate={{
              opacity: 1,
              bottom: 80,
            }}
            exit={{
              opacity: 0,
              bottom: -40
            }}
            transition={{
              type: 'timing',
              duration: 1000
            }}
            className='absolute w-[90%] mx-5 z-50 py-4 border border-red rounded-md'
          >
            <TextPrimary className='font-sf-semibold text-center'>
              Will soon be available for you.
            </TextPrimary>
          </MotiView>
        )}
      </AnimatePresence>
    </>
  );
}

export default CustomTabButton;
