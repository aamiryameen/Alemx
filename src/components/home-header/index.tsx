import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Avatar from 'components/avatar';
import IconButton from 'components/icon-button';
import TextPrimary from 'components/typography/text-primary';
import NotificationIcon from '../../../assets/svgs/notification.svg';


function HomeHeader() {
  const user = useUser(state => state.user);

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      className='flex-row items-center mx-5 mt-3'
    >
      <Avatar source={require('../../../assets/images/avatard.webp')} />
      <TextPrimary className='flex-1 text-xl font-sf-regular ml-3'>
        {user?.username ?? 'Username'}
      </TextPrimary>
      <IconButton className='w-12 h-12 bg-dm-primary'>
        <NotificationIcon />
      </IconButton>
    </SafeAreaView>
  );
}

export default HomeHeader;
