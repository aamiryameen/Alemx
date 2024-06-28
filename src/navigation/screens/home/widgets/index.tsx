import React, {
  memo,
  useState,
  useEffect,
} from 'react';
import { View } from 'react-native';
import { AnimatePresence, MotiView } from 'moti';
import { useNavigation } from '@react-navigation/native';

import HomeQR from '../home-qr';
import HomeWidget from '../home-widget';
import BalanceWidget from '../home-widget/balance';
import ExchangeWidget from '../home-widget/exchange';
import MessengerWidget from '../home-widget/messenger';
import PaymentWidgetItems from '../home-widget/payment';
import TextPrimary from 'components/typography/text-primary';
import type { TabsScreenProps } from 'types/navigation';
import ChatIcon from '../../../../../assets/svgs/chat.svg';
import WalletIcon from '../../../../../assets/svgs/wallet.svg';


function HomeWidgets() {
  const navigation = useNavigation<TabsScreenProps<'HomeStack'>['navigation']>();
  const [showComingSoon, setShowComingSoon] = useState(false);

  useEffect(() => {
    if (!showComingSoon) return;

    const timeout = setTimeout(() => {
      setShowComingSoon(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [showComingSoon]);

  function handleWalletPress() {
    navigation.navigate('WalletStack');
  }

  return (
    <View className='relative'>
      <View className='flex-row my-3 px-3'>
        <HomeWidget
          Icon={WalletIcon}
          title='Payment'
          className='mr-1'
          onPress={() => setShowComingSoon(true)}
        >
          <PaymentWidgetItems />
        </HomeWidget>
        <HomeWidget
          Icon={ChatIcon}
          title='Exchange'
          className='ml-1'
          onPress={() => setShowComingSoon(true)}
        >
          <ExchangeWidget />
        </HomeWidget>
      </View>
      <View className='flex-row mb-5 px-3'>
        <HomeWidget
          Icon={WalletIcon}
          title='Wallet'
          className='mr-1'
          onPress={handleWalletPress}
        >
          <BalanceWidget />
        </HomeWidget>
        <HomeWidget
          Icon={ChatIcon}
          title='Messenger'
          className='ml-1'
          onPress={() => setShowComingSoon(true)}
        >
          <MessengerWidget />
        </HomeWidget>
      </View>
      <HomeQR />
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
              duration: 1000,
            }}
            className='absolute z-50 w-[95%] self-center mt-5 py-4 border border-red rounded-md'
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


export default memo(HomeWidgets);
