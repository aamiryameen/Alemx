import React from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeQR from './home-qr';
import HomeWidgets from './widgets';
import HomePageStories from './stories';
import AttentionButton from 'components/attention-button';

function HomeScreen() {
  return (
    <SafeAreaView className="flex-1" edges={['left', 'right']}>
      <ScrollView>
        <View className="flex-1 mx-3">
          <HomePageStories />
          <HomeWidgets />
          <HomeQR />
        </View>
        <View className="m-3">
          <AttentionButton />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default HomeScreen;
