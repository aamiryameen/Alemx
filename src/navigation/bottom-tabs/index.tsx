import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';

import { COLORS } from 'lib/colors';
import HomeStack from 'navigation/stacks/home';
import { IS_IOS } from 'lib/constants/platform';
import WalletStack from 'navigation/stacks/wallet';
import { navigationRef } from 'lib/utils/navigation';
import { showTabBarOnChats, showTabBarOnWallet } from 'lib/utils/bottom-tabs';
import PopupButtons, { PopupButtonsData } from 'components/popup-buttons';
import type {
  BottomTabsParamList,
  RootStackScreenProps,
} from 'types/navigation';
import HomeIcon from 'assets/svgs/home.svg';
import ChatIcon from 'assets/svgs/chat.svg';
import WalletIcon from 'assets/svgs/wallet.svg';

import BtnPlusIcon from 'assets/svgs/btnPlus.svg';
import ChatsStack from 'navigation/stacks/chats';
import BottomBtns from 'components/bottom-btns';

const Tab = createBottomTabNavigator<BottomTabsParamList>();

const TabBarCircle = ({ focused }: { focused: boolean }) => (
  <View
    className={`w-2 h-2 rounded-full mt-1 ${
      focused ? 'bg-red' : 'bg-transparent'
    }`}
  />
);

function BottomTabs() {
  const { bottom } = useSafeAreaInsets();
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);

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
        initialRouteName="HomeStack">
        <Tab.Screen
          name="HomeStack"
          component={HomeStack}
          options={{
            tabBarIcon: ({ focused }) => (
              <View className="justify-center items-center">
                <HomeIcon color={focused ? 'white' : '#4E455A'} />
                <TabBarCircle focused={focused} />
              </View>
            ),
            tabBarLabel: () => null,
            headerShown: false,
          }}
        />
        <Tab.Screen
          name="ActionButton"
          component={() => null}
          options={{
            tabBarButton: props => (
              <TouchableOpacity
                {...props}
                className="justify-center items-center top-[-15px]"
                onPress={() => setIsModalVisible(!isModalVisible)}>
                <BtnPlusIcon color={isModalVisible ? 'white' : '#4E455A'} />
              </TouchableOpacity>
            ),
          }}
        />
        <Tab.Screen
          name="WalletStack"
          component={WalletStack}
          options={({ route }) => {
            return {
              tabBarIcon: ({ focused }) => (
                <View className="justify-center items-center">
                  <WalletIcon color={focused ? 'white' : '#4E455A'} />
                  <TabBarCircle focused={focused} />
                </View>
              ),
              tabBarLabel: () => null,
              headerShown: false,
              ...showTabBarOnWallet(route),
            };
          }}
        />
        <Tab.Screen
          name="ChatsStack"
          component={ChatsStack}
          options={({ route }) => {
            return {
              tabBarIcon: ({ focused }) => (
                <View className="justify-center items-center">
                  <ChatIcon color={focused ? 'white' : '#4E455A'} />
                  <TabBarCircle focused={focused} />
                </View>
              ),
              tabBarLabel: () => null,
              headerShown: false,
              ...showTabBarOnChats(route),
            };
          }}
          listeners={{
            tabPress: e => {
              e.preventDefault();

              navigationRef.reset({
                index: 0,
                routes: [
                  {
                    name: 'ChatsStack',
                    params: {
                      screen: 'Chats',
                    },
                  },
                ],
              });
            },
          }}
        />
      </Tab.Navigator>
      <BottomBtns
        isModalVisible={isModalVisible}
        setIsModalVisible={setIsModalVisible}
      />
    </>
  );
}

export default BottomTabs;
