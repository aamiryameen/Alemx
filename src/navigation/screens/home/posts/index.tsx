import React from 'react';
import { View } from 'react-native';

import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import PostFooterButtons from './footer-buttons';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import DotsIcon from '../../../../../assets/svgs/dots-horizontal.svg';


function HomePosts() {
  return (
    <View className='mx-3 my-5'>
      <View className='bg-dm-primary p-4 rounded-[20px]'>
        <View className='flex-row items-center'>
          <Avatar
            className='w-[42px] h-[42px]'
            source={require('../../../../../assets/images/logo-token.jpeg')}
          />
          <View className='ml-3 flex-1'>
            <TextPrimary>
              AlemX
            </TextPrimary>
          </View>
          <IconButton>
            <DotsIcon width={26} height={26} />
          </IconButton>
        </View>
        <View className='mt-4 rounded-xl overflow-hidden'>
          <StyledFastImage
            className='w-full h-[346px]'
            source={require('../../../../../assets/images/story3.png')}
          />
        </View>
        <PostFooterButtons />
      </View>
    </View>
  );
}

export default HomePosts;
