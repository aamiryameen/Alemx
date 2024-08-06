import React, { useEffect, useState } from 'react';
import { AnimatePresence, MotiView } from 'moti';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { COLORS } from 'lib/colors';
import HomeStack from 'navigation/stacks/home';
import { IS_IOS } from 'lib/constants/platform';
import ReelsStack from 'navigation/stacks/reels';
import ChatsStack from 'navigation/stacks/chats';
import EmptyTabScreen from 'components/empty-tab';
import WalletStack from 'navigation/stacks/wallet';
import WalletHeader from 'components/wallet-header';
import { checkShowTabBar } from 'lib/utils/show-tab-bar';
import TabActionButton from 'components/tab-action-button';
import TextPrimary from 'components/typography/text-primary';
import type { BottomTabsParamList } from 'types/navigation';
import HomeIcon from 'assets/svgs/home.svg';
import ChatIcon from 'assets/svgs/chat.svg';
import ReelsIcon from 'assets/svgs/reels.svg';
import WalletIcon from 'assets/svgs/wallet.svg';


const Tab = createBottomTabNavigator<BottomTabsParamList>();

function BottomTabs() {
  const { bottom } = useSafeAreaInsets();
  const [showSoonMessage, setShowSoonMessage] = useState(false);

  useEffect(() => {
    if (!showSoonMessage) return;

    const timeout = setTimeout(() => {
      setShowSoonMessage(false);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [showSoonMessage]);

  return (
    <>
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            backgroundColor: COLORS.primaryBg,
            borderTopColor: IS_IOS ? COLORS.primaryBg : COLORS.brdrPrimaryDm,
            borderTopWidth: IS_IOS ? 0 : 1,
            height: bottom + 60,
            paddingTop: 10,
            shadowColor: COLORS.gray50,
            shadowOpacity: 0.1,
            shadowRadius: 0.1,
            elevation: 5,
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
          },
          tabBarActiveTintColor: COLORS.lightBlue,
          tabBarInactiveTintColor: COLORS.txtDmPrimary,
          tabBarAllowFontScaling: false,
          tabBarHideOnKeyboard: true,
          tabBarLabelStyle: {
            fontSize: 12,
            fontFamily: 'Inter-Medium',
          },
        }}
        initialRouteName='HomeStack'
      >
        <Tab.Screen
          name='HomeStack'
          component={HomeStack}
          options={({ route }) => ({
            title: 'Home',
            tabBarIcon: ({ focused }) => (
              <HomeIcon
                fill={focused ? COLORS.lightBlue : COLORS.txtDmPrimary}
              />
            ),
            headerShown: false,
            ...(checkShowTabBar(route)),        
          })}
        />
        <Tab.Screen
          name='WalletStack'
          component={WalletStack}
          options={{
            title: 'Wallet',
            tabBarIcon: ({ focused }) => (
              <WalletIcon
                fill={focused ? COLORS.lightBlue : COLORS.txtDmPrimary}
              />
            ),
            header: () => <WalletHeader />,
          }}
        />
        <Tab.Screen
          name='ActionButton'
          component={EmptyTabScreen}
          options={{
            tabBarButton: () => <TabActionButton />,
          }}
        />
        <Tab.Screen
          name='ReelsStack'
          component={ReelsStack}
          options={{
            title: 'Reels',
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <ReelsIcon
                fill={focused ? COLORS.lightBlue : COLORS.txtDmPrimary}
              />
            ),
          }}
          listeners={{
            tabPress: (e) => {
              e.preventDefault();
              setShowSoonMessage(true);
            }
          }}
        />
        <Tab.Screen
          name='ChatsStack'
          component={ChatsStack}
          options={{
            title: 'Chats',
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <ChatIcon
                fill={focused ? COLORS.lightBlue : COLORS.txtDmPrimary}
              />
            ),
          }}
          listeners={{
            tabPress: (e) => {
              e.preventDefault();
              setShowSoonMessage(true);
            }
          }}
        />
      </Tab.Navigator>
      <AnimatePresence exitBeforeEnter>
        {showSoonMessage && (
          <MotiView
            from={{
              opacity: 0,
              bottom: -40
            }}
            animate={{
              opacity: 1,
              bottom: 80,
            }}
            exit={{
              opacity: 0,
              bottom: -40
            }}
            transition={{
              type: 'timing',
              duration: 1000
            }}
            className='absolute w-[90%] mx-5 z-50 py-4 border border-red rounded-md'
          >
            <TextPrimary className='font-int-semibold text-center'>
              Will soon be available for you.
            </TextPrimary>
          </MotiView>
        )}
      </AnimatePresence>
    </>
  );
}

export default BottomTabs;
