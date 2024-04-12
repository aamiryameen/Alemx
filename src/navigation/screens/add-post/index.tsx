import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import TextPrimary from 'components/typography/text-primary';


function AddPostScreen() {
  return (
    <SafeAreaView className='flex-1 items-center justify-center' edges={['bottom']}>
      <TextPrimary>
        Coming soon
      </TextPrimary>
    </SafeAreaView>
  );
}

export default AddPostScreen;
