import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { AnimatePresence, MotiView } from 'moti';
import { SafeAreaView } from 'react-native-safe-area-context';

import HomeQR from './home-qr';
import HomePosts from './posts';
import HomeWidget from './home-widget';
import HomePageStories from './stories';
import BalanceWidget from './home-widget/balance';
import ExchangeWidget from './home-widget/exchange';
import MessengerWidget from './home-widget/messenger';
import PaymentWidgetItems from './home-widget/payment';
import AttentionButton from 'components/attention-button';
import TextPrimary from 'components/typography/text-primary';
import ChatIcon from '../../../../assets/svgs/chat.svg';
import WalletIcon from '../../../../assets/svgs/wallet.svg';


function HomeScreen() {
  const [showComingSoon, setShowComingSoon] = useState(false);

  useEffect(() => {
    if (!showComingSoon) return;

    const timeout = setTimeout(() => {
      setShowComingSoon(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [showComingSoon]);

  return (
    <SafeAreaView className='flex-1' edges={['left', 'right']}>
      <ScrollView className='flex-1 pb-5 mt-1'>
        <HomePageStories />
        <AnimatePresence exitBeforeEnter>
          {showComingSoon && (
            <MotiView
              from={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              transition={{
                type: 'timing',
                duration: 1000
              }}
              className='z-50 mx-5 mt-5 py-4 border border-red rounded-md'
            >
              <TextPrimary className='font-sf-semibold text-center'>
                Will soon be available for you.
              </TextPrimary>
            </MotiView>
          )}
        </AnimatePresence>
        <View className='relative'>
          <Pressable
            className='flex-row my-3 px-3'
            onPress={() => setShowComingSoon(true)}
          >
            <HomeWidget
              Icon={WalletIcon}
              title='Payment'
              className='mr-1'
            >
              <PaymentWidgetItems />
            </HomeWidget>
            <HomeWidget
              Icon={ChatIcon}
              title='Exchange'
              className='ml-1'
            >
              <ExchangeWidget />
            </HomeWidget>
          </Pressable>
          <Pressable
            className='flex-row mb-5 px-3'
            onPress={() => setShowComingSoon(true)}
          >
            <HomeWidget
              Icon={WalletIcon}
              title='Wallet'
              className='mr-1'
            >
              <BalanceWidget />
            </HomeWidget>
            <HomeWidget
              Icon={ChatIcon}
              title='Messenger'
              className='ml-1'
            >
              <MessengerWidget />
            </HomeWidget>
          </Pressable>
          <HomeQR />
        </View>
        <View className='px-3'>
          <AttentionButton />
          <HomePosts />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default HomeScreen;
