import React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AttentionButton from 'components/attention-button';


function HomeScreen() {
  return (
    <SafeAreaView className='flex-1 justify-end' edges={['left', 'right']}>
      <View className='mx-5 mb-3'>
        <AttentionButton />
      </View>
    </SafeAreaView>
  );
}

export default HomeScreen;
