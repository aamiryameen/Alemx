import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { COLORS } from 'lib/colors';
import HomeStack from 'navigation/stacks/home';
import HomeHeader from 'components/home-header';
import ReelsStack from 'navigation/stacks/reels';
import ChatsStack from 'navigation/stacks/chats';
import EmptyTabScreen from 'components/empty-tab';
import WalletStack from 'navigation/stacks/wallet';
// import WalletHeader from 'components/wallet-header';
import TabActionButton from 'components/tab-action-button';
import CustomTabButton from 'components/custom-tab-button';
import type { BottomTabsParamList } from 'types/navigation';
import HomeIcon from '../../../assets/svgs/home.svg';
import ChatIcon from '../../../assets/svgs/chat.svg';
import ReelsIcon from '../../../assets/svgs/reels.svg';
import WalletIcon from '../../../assets/svgs/wallet.svg';


const Tab = createBottomTabNavigator<BottomTabsParamList>();

function BottomTabs() {
  const { bottom } = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: COLORS.primaryBg,
          borderColor: COLORS.brdrPrimaryDm,
          height: bottom + 60,
          paddingTop: 10,
          shadowColor: COLORS.gray90,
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
          fontFamily: 'SFRounded-Medium',
        },
      }}
      initialRouteName='HomeStack'
    >
      <Tab.Screen
        name='HomeStack'
        component={HomeStack}
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <HomeIcon
              fill={focused ? COLORS.lightBlue : COLORS.txtDmPrimary}
            />
          ),
          header: () => <HomeHeader />,
        }}
      />
      <Tab.Screen
        name='WalletStack'
        component={WalletStack}
        options={{
          // title: 'Wallet',
          // tabBarIcon: ({ focused }) => (
          //   <WalletIcon
          //     fill={focused ? COLORS.lightBlue : COLORS.txtDmPrimary}
          //   />
          // ),
          // header: () => <WalletHeader />,
          tabBarButton: () => <CustomTabButton title='Wallet' Icon={<WalletIcon fill={COLORS.txtDmPrimary} />} />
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
          // title: 'Reels',
          // headerShown: false,
          // tabBarIcon: ({ focused }) => (
          //   <ReelsIcon
          //     fill={focused ? COLORS.lightBlue : COLORS.txtDmPrimary}
          //   />
          // ),
          tabBarButton: () => <CustomTabButton title='Reels' Icon={<ReelsIcon fill={COLORS.txtDmPrimary} />} />
        }}
      />
      <Tab.Screen
        name='ChatsStack'
        component={ChatsStack}
        options={{
          // title: 'Chats',
          // headerShown: false,
          // tabBarIcon: ({ focused }) => (
          //   <ChatIcon
          //     fill={focused ? COLORS.lightBlue : COLORS.txtDmPrimary}
          //   />
          // ),
          tabBarButton: () => <CustomTabButton title='Chats' Icon={<ChatIcon fill={COLORS.txtDmPrimary} />} />
        }}
      />
    </Tab.Navigator>
  );
}

export default BottomTabs;
