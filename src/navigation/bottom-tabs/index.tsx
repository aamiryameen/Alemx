import React, { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';

import { COLORS } from 'lib/colors';
import HomeStack from 'navigation/stacks/home';
import { IS_IOS } from 'lib/constants/platform';
import WalletStack from 'navigation/stacks/wallet';
import { checkShowTabBar } from 'lib/utils/show-tab-bar';
import { showTabBarOnWallet } from 'lib/utils/bottom-tabs';
import type {
  BottomTabsParamList,
  RootStackScreenProps,
} from 'types/navigation';
import HomeIcon from 'assets/svgs/home.svg';
import WalletIcon from 'assets/svgs/wallet.svg';
import CopyIcon from 'assets/svgs/copyLight.svg';
import ChatIcon from 'assets/svgs/postChat.svg';
import BtnPlusIcon from 'assets/svgs/btnPlus.svg';
import { StyleSheet, Text, TouchableOpacity, View, Modal } from 'react-native';
import PopupButtons from 'components/popup-buttons';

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
  const navigation =
    useNavigation<RootStackScreenProps<'BottomTabs'>['navigation']>();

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
          options={{
            tabBarIcon: ({ focused }) => (
              <View className="justify-center items-center">
                <WalletIcon color={focused ? 'white' : '#4E455A'} />
                <TabBarCircle focused={focused} />
              </View>
            ),
            tabBarLabel: () => null,
            headerShown: false,
          }}
        />
      </Tab.Navigator>
      <PopupButtons
        isOpen={isModalVisible}
        st="bottom-[66px] w-[208px] h-[96px]"
        styles={{
          left: '50%',
          transform: [{ translateX: -104 }],
        }}>
        <TouchableOpacity
          className="flex flex-row gap-2 items-center pt-0 pr-[23px] pb-1 mb-2 max-h-8 bg-blue-3 rounded"
          onPress={e => {
            e.preventDefault();
            setIsModalVisible(false);
            navigation.navigate('AddPost' as any, {
              screen: 'AddPostScreen',
            });
          }}>
          <ChatIcon />
          <Text className="text-[12px] leading-[12px] font-light color text-lm-primary ">
            Create Post
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className="flex flex-row gap-2 items-center pt-0 pr-[23px] pb-1 mb-2 max-h-8 bg-blue-3 rounded"
          onPress={e => {
            e.preventDefault();
            setIsModalVisible(false);
            navigation.navigate('AddStory' as any, {
              screen: 'AddStoryScreen',
            });
          }}>
          <CopyIcon />
          <Text className="text-[12px] leading-[12px] font-light color text-lm-primary ">
            Create Story
          </Text>
        </TouchableOpacity>
      </PopupButtons>
    </>
  );
}

export default BottomTabs;
