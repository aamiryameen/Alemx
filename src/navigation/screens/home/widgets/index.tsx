import React, { memo } from 'react';
import { View } from 'react-native';

import HomeWidget from '../home-widget';
import MessengerWidget from 'navigation/screens/home/home-widget/messenger';
import ChatIcon from 'assets/svgs/chat.svg';


function HomeWidgets() {
  return (
    <>
      <View className='flex-1 relative my-5'>
        <HomeWidget
          Icon={ChatIcon}
          title='Messenger'
          className='mr-1'
        >
          <MessengerWidget />
        </HomeWidget>
      </View>
    </>  
  );
}

export default memo(HomeWidgets);
