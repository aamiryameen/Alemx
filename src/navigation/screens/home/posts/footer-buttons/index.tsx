import React, { useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { AnimatePresence, MotiView } from 'moti';

import IconButton from 'components/icon-button';
import Caption from 'components/typography/caption';
import TextPrimary from 'components/typography/text-primary';
import LikeIcon from '../../../../../../assets/svgs/heart.svg';
import ShareIcon from '../../../../../../assets/svgs/share-p.svg';
import CommentIcon from '../../../../../../assets/svgs/comment.svg';
import ActivityIcon from '../../../../../../assets/svgs/activity.svg';
import DollarIcon from '../../../../../../assets/svgs/dollar-circle.svg';
import BitcoinIcon from '../../../../../../assets/svgs/bitcoin-circle.svg';


function PostFooterButtons() {
  const [showSoonMessage, setShowSoonMessage] = useState(false);

  useEffect(() => {
    if (!showSoonMessage) return;

    const timeout = setTimeout(() => {
      setShowSoonMessage(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [showSoonMessage]);

  function handlePress() {
    setShowSoonMessage(true);
  }

  return (
    <View className='flex-row items-center justify-between mt-5'>
      <View className='flex-row items-center'>
        <IconButton className='flex-row items-center bg-dm-secondary p-2.5 rounded-[40px]' onPress={handlePress}>
          <LikeIcon />
          <Caption className='font-sf-medium text-txt-dm-primary ml-1.5'>
            23
          </Caption>
        </IconButton>
        <IconButton className='flex-row items-center bg-dm-secondary p-2.5 mx-2 rounded-[40px]' onPress={handlePress}>
          <CommentIcon />
          <Caption className='font-sf-medium text-txt-dm-primary ml-1.5'>
            2
          </Caption>
        </IconButton>
        <IconButton className='flex-row items-center bg-dm-secondary p-2.5 rounded-[40px]' onPress={handlePress}>
          <ShareIcon />
          <Caption className='font-sf-medium text-txt-dm-primary ml-1.5'>
            1
          </Caption>
        </IconButton>
      </View>
      <TouchableOpacity className='flex-row items-center bg-dm-secondary p-2.5 rounded-[40px]' onPress={handlePress}>
        <ActivityIcon />
        <View className='mx-2'>
          <BitcoinIcon />
        </View>
        <DollarIcon />
      </TouchableOpacity>
      <AnimatePresence exitBeforeEnter>
        {showSoonMessage && (
          <MotiView
            from={{
              opacity: -1,
              bottom: -10
            }}
            animate={{
              opacity: 1,
              bottom: 0,
            }}
            exit={{
              opacity: 0,
              bottom: -10
            }}
            transition={{
              type: 'timing',
              duration: 1000
            }}
            className='absolute w-full z-50 py-4 border border-red rounded-md'
          >
            <TextPrimary className='font-sf-semibold text-center'>
              Will soon be available for you.
            </TextPrimary>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}

export default PostFooterButtons;
