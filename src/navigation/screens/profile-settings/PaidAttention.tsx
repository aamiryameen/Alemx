import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import ScreenHeader from 'components/screen-header';
import ToggleSwitch from 'components/toggle-switch';
// import NoticeModal from 'components/NoticeModal';
import GeneralModal from 'components/GeneralModal';
import LoadingModal from 'components/modals/loading';

import useUser from 'store/user';
import useToggle from 'hooks/useToggle';

import { clearGoogleCredentials } from 'lib/utils/google-auth';
import { clearUserCredentials } from 'lib/utils/user';
import { wait } from 'lib/utils/wait';
import { showErrorToast, showInfoToast } from 'lib/utils/toast';

import { GoogleSignin } from '@react-native-google-signin/google-signin';
import messaging from '@react-native-firebase/messaging';
import { logoutClearVariables, mirrorflyLogout } from 'services/mirrorfly';
import { deleteAccount, logout } from 'services/user';

// Icons
import Statistic from 'assets/svgs/statistic.svg';
import Transactions from 'assets/svgs/transactions.svg';
import AttentionPrice from 'assets/svgs/attention_price.svg';
import Adsntensity from 'assets/svgs/ads_intensity.svg';
import StatisticWatch from 'assets/svgs/statistic_watch.svg';
import EditIcon from 'assets/svgs/edit.svg';
import BellIcon from 'assets/svgs/block-reels.svg';
import ProfileIcon from 'assets/svgs/faceIcon.svg';
import LogoutIcon from 'assets/svgs/LockLogOutIcon.svg';
import LanguageIcon from 'assets/svgs/myLang.svg';
import InfoIcon from 'assets/svgs/myInfoIcon.svg';
import SupportIcon from 'assets/svgs/supportIcon.svg';
import TrashIcon from 'assets/svgs/deleteAccountIcon.svg';
import NotificationIcon from 'assets/svgs/profileIcon.svg';
import PrivacyIcon from 'assets/svgs/privacyIcon.svg';
import ChangePasswordIcon from 'assets/svgs/changePassIcon.svg';
import ArrowRightIcon from 'assets/svgs/arrow-right.svg';
import useGetBlackListUsers from 'services/user/block-users';
import Toast from 'react-native-toast-message';

interface SettingsItemProps {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  showArrow?: boolean;
  showToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
  textColor?: string;
  iconColor?: string;
}

const SettingsItem: React.FC<SettingsItemProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  showArrow = true,
  showToggle = false,
  toggleValue = false,
  onToggle,
  textColor = 'text-white',
  iconColor = 'white'
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={showToggle}
      className="flex-row items-center py-4 px-5"
    >
      <View className="w-6 h-6 mr-4 items-center justify-center">
        {React.cloneElement(icon as React.ReactElement, { 
          color: iconColor,
          width: 20,
          height: 20 
        })}
      </View>
      <View className="flex-1">
        <Text className={`font-inter-regular text-base font-normal ${textColor}`}>
          {title}
        </Text>
        {subtitle && (
          <Text className="font-inter-regular text-sm font-normal text-gray-20 mt-1">
            {subtitle}
          </Text>
        )}
      </View>
      {showToggle ? (
        <ToggleSwitch
          value={toggleValue}
          onToggle={() => onToggle?.(!toggleValue)}
        />
      ) : showArrow ? (
        // <Text className="text-white text-lg">›</Text>
        <ArrowRightIcon color="#FFFFFF66" width={20} height={20} />
      ) : null}
    </TouchableOpacity>
  );
};

const PaidAttention: React.FC = () => {
  const navigation = useNavigation<MyProfileStackScreenProps<'myProfileSettings'>['navigation']>();
  const { data: blackListUsers, isLoading: isLoadingBlackListUsers } = useGetBlackListUsers();
  const setUser = useUser(state => state.setUser);
  
  const [faceIdEnabled, setFaceIdEnabled] = useState(true);
  const [isVisibleNotice, setIsVisibleNotice] = useState(false);
  const [sheetType, setSheetType] = useState<'delete' | 'logout' | null>(null);
  const [isPending, toggleIsPending] = useToggle(false);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleOpenModalNotice = useCallback((type: 'delete' | 'logout') => {
    setSheetType(type);
    setIsVisibleNotice(true);
  }, []);

  const handleCloseNotice = useCallback(() => {
    return new Promise(resolve => {
      setIsVisibleNotice(false);
      setTimeout(resolve, 300);
    });
  }, []);

  const handleConfirm = useCallback(async () => {
    toggleIsPending();

    const actionFunc = sheetType === 'delete' ? deleteAccount : logout;

    try {
      await handleCloseNotice();
      await actionFunc();

      const isSignedWithGoogle = await GoogleSignin.isSignedIn();

      if (isSignedWithGoogle) {
        await clearGoogleCredentials();
      }

      clearUserCredentials();

      await messaging().deleteToken();

      const res = await mirrorflyLogout();
      if (res === 200) {
        wait(1000).then(() => {
          logoutClearVariables();
        });
      }

      toggleIsPending();
      setUser(null);
    } catch {
      showErrorToast();
      toggleIsPending();
    }
  }, [sheetType, handleCloseNotice, setUser]);

  const handleFaceIdToggle = useCallback((value: boolean) => {
    setFaceIdEnabled(value);
    // TODO: Implement Face ID preference saving
    console.log('Face ID toggled:', value);
  }, []);

   return (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
    {isPending && <LoadingModal />}
    
    <ScreenHeader
      title="Paid attention"
      customHandle={handleBack}
      textContainerStyles="ml-20"
      textStyles="text-lg font-bold"
    />

    <ScrollView className="flex-1">
      {/* ACCOUNT Section */}
      <View className="mt-6">
        <Text className="text-gray-22 text-xs font-normal font-int-regular uppercase tracking-wider px-5 mb-2">
          PAID ATTENTION
        </Text>
        
        <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
          <SettingsItem
            icon={<AttentionPrice width={20} height={20} color="white" />}
            title="Attention price"
            onPress={() => navigation.navigate('ProfileAttentionPrice' as never)}
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          <SettingsItem
            icon={<Statistic width={20} height={20} color="white" />}
            title="Statistics"
            onPress={() => showInfoToast('Coming soon.....', 'We are working on it...')}
          />
          
   
          
          <SettingsItem
            icon={<Transactions width={20} height={20} color="white" />}
            title="Transactions"
            onPress={() => showInfoToast('Coming soon.....', 'We are working on it...')}
            iconColor='white'
          />
          

          
       
        </View>
      </View>

      {/* SECURITY Section */}
      <View className="mt-8">
      <Text className="text-gray-22 text-xs font-normal font-int-regular uppercase tracking-wider px-5 mb-2">
          WATCH & EARN
        </Text>
        
        <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
        <SettingsItem
            icon={<AttentionPrice width={20} height={20} color="white" />}
            title="Interests"
            onPress={() => showInfoToast('Coming soon.....', 'We are working on it...')}
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          
          <SettingsItem
            icon={<Adsntensity width={20} height={20} />}
            title="Ads intensity"
            onPress={() => showInfoToast('Coming soon.....', 'We are working on it...')}
          />   
         <View className="h-px bg-gray-700 mx-5" />
          <SettingsItem
            icon={<StatisticWatch width={20} height={20} />}
            title="Statistic"
            onPress={() => showInfoToast('Coming soon.....', 'We are working on it...')}
          />
            <View className="h-px bg-gray-700 mx-5" />
            <SettingsItem
            icon={<Transactions width={20} height={20} />}
            title="History"
            onPress={() => showInfoToast('Coming soon.....', 'We are working on it...')}
          />
           
        </View>
      </View>
    </ScrollView>
  </SafeAreaView>
   )

}

export default PaidAttention;