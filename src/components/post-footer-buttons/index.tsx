import React from 'react';
import { TouchableOpacity, View } from 'react-native';

import useSoon from 'hooks/useSoon';
import IconButton from 'components/icon-button';
import Caption from 'components/typography/caption';
import AvailableSoon from 'components/available-soon';
import LikeIcon from 'assets/svgs/heart.svg';
import ShareIcon from 'assets/svgs/share-p.svg';
import CommentIcon from 'assets/svgs/comment.svg';
import ActivityIcon from 'assets/svgs/activity.svg';
import DollarIcon from 'assets/svgs/dollar-circle.svg';
import BitcoinIcon from 'assets/svgs/bitcoin-circle.svg';


function PostFooterButtons() {
  const [showSoonMessage, showAlert] = useSoon();

  return (
    <View className='flex-row items-center justify-between mt-5'>
      <View className='flex-row items-center'>
        <IconButton className='flex-row items-center bg-dm-secondary p-2.5 rounded-[40px]' onPress={showAlert}>
          <LikeIcon />
          <Caption className='font-int-medium text-txt-dm-primary ml-1.5'>
            23
          </Caption>
        </IconButton>
        <IconButton className='flex-row items-center bg-dm-secondary p-2.5 mx-2 rounded-[40px]' onPress={showAlert}>
          <CommentIcon />
          <Caption className='font-int-medium text-txt-dm-primary ml-1.5'>
            2
          </Caption>
        </IconButton>
        <IconButton className='flex-row items-center bg-dm-secondary p-2.5 rounded-[40px]' onPress={showAlert}>
          <ShareIcon />
          <Caption className='font-int-medium text-txt-dm-primary ml-1.5'>
            1
          </Caption>
        </IconButton>
      </View>
      <TouchableOpacity className='flex-row items-center bg-dm-secondary p-2.5 rounded-[40px]' onPress={showAlert}>
        <ActivityIcon />
        <View className='mx-2'>
          <BitcoinIcon />
        </View>
        <DollarIcon />
      </TouchableOpacity>
      <AvailableSoon
        show={showSoonMessage}
        positionFrom={{ top: -30 }}
        positionTo={{ top: 0 }}
      />
    </View>
  );
}

export default PostFooterButtons;
