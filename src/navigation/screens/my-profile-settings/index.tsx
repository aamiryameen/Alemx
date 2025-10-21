import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import type { MyProfileStackScreenProps } from 'types/navigation';
import { BottomSheetModal } from '@gorhom/bottom-sheet';

import IconButton from 'components/icon-button';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';
import ToggleSwitch from 'components/toggle-switch';
// import NoticeModal from 'components/NoticeModal';
import GeneralModal from 'components/GeneralModal';
import LoadingModal from 'components/modals/loading';

import useUser from 'store/user';
import useToggle from 'hooks/useToggle';

import { clearGoogleCredentials } from 'lib/utils/google-auth';
import { clearUserCredentials } from 'lib/utils/user';
import { wait } from 'lib/utils/wait';
import { showErrorToast } from 'lib/utils/toast';

import { GoogleSignin } from '@react-native-google-signin/google-signin';
import messaging from '@react-native-firebase/messaging';
import { logoutClearVariables, mirrorflyLogout } from 'services/mirrorfly';
import { deleteAccount, logout } from 'services/user';

// Icons
import PaidAttensionIcon from 'assets/svgs/paid_attention.svg';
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

const MyProfileSettings: React.FC = () => {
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

    try {
      await handleCloseNotice();
      
      // Try to logout from API first
      try {
        const actionFunc = sheetType === 'delete' ? deleteAccount : logout;
        await actionFunc();
      } catch (apiError) {
        console.log('API logout failed, continuing with local cleanup:', apiError);
        // Continue with local cleanup even if API fails
      }

      // Check Google Sign-in status safely
      try {
        const currentUser = await GoogleSignin.getCurrentUser();
        if (currentUser) {
          await clearGoogleCredentials();
        }
      } catch (googleError) {
        console.log('Google Sign-in check failed:', googleError);
        // Continue with logout process
      }

      // Clear local credentials
      clearUserCredentials();

      // Clear Firebase messaging token
      try {
        await messaging().deleteToken();
      } catch (messagingError) {
        console.log('Firebase messaging token deletion failed:', messagingError);
      }

      // Mirrorfly logout
      try {
        const res = await mirrorflyLogout();
        if (res === 200) {
          wait(1000).then(() => {
            logoutClearVariables();
          });
        }
      } catch (mirrorflyError) {
        console.log('Mirrorfly logout failed:', mirrorflyError);
      }

      // Clear user state and navigate
      setUser(null);
      
      // Navigate to auth stack
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'AuthStack' }],
        })
      );

    } catch (error) {
      console.error('Logout error:', error);
      showErrorToast('Logout failed. Please try again.');
    } finally {
      toggleIsPending();
    }
  }, [sheetType, handleCloseNotice, setUser, navigation]);

  const handleFaceIdToggle = useCallback((value: boolean) => {
    setFaceIdEnabled(value);
    // TODO: Implement Face ID preference saving
    console.log('Face ID toggled:', value);
  }, []);

   return (
    <SafeAreaView className="flex-1" edges={['top', 'bottom', 'left', 'right']}>
    {isPending && <LoadingModal />}
    
    <View className='flex-row items-center justify-between px-4 py-3'>
      <IconButton onPress={handleBack} className='w-10 h-10'>
        <BackIcon />
      </IconButton>
      <Text className='text-lg font-semibold text-white'>Settings</Text>
      <View className='w-10' />
    </View>

    <ScrollView className="flex-1">
      {/* ACCOUNT Section */}
      <View>
        <Text className="text-gray-22 text-xs font-normal font-int-regular uppercase tracking-wider px-5 mb-2">
          ACCOUNT
        </Text>
        
        <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
          <SettingsItem
            icon={<EditIcon width={20} height={20} color="white" />}
            title="Edit profile"
            onPress={() => navigation.navigate('EditProfile' as never)}
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          <SettingsItem
            icon={<PaidAttensionIcon width={20} height={20} color="white" />}
            title="Paid attention"
            onPress={() => navigation.navigate('PaidAttention' as never)}
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          
          <SettingsItem
            icon={<NotificationIcon width={20} height={20} color="white" />}
            title="Notifications"
            onPress={() => navigation.navigate('NotificationsSettings' as never)}
            iconColor='white'
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          
          <SettingsItem
            icon={<PrivacyIcon width={20} height={20} color="white" />}
            title="Privacy"
            onPress={() => navigation.navigate('myPrivacySettings' as never)}
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          
          <SettingsItem
            icon={<BellIcon width={20} height={20} />}
            title="Blacklist"
            subtitle={isLoadingBlackListUsers ? 'Loading...' : `${blackListUsers?.length ?? 0} people`}
            onPress={() => navigation.navigate('Blacklist' as never)}
          />
        </View>
      </View>

      {/* SECURITY Section */}
      <View className="mt-8">
      <Text className="text-gray-22 text-xs font-normal font-int-regular uppercase tracking-wider px-5 mb-2">
          SECURITY
        </Text>
        
        <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
          <SettingsItem
            icon={<ProfileIcon  width={20} height={20} />}
            title="Face ID"
            subtitle="Quick access via face recognition"
            showToggle={true}
            toggleValue={faceIdEnabled}
            onToggle={handleFaceIdToggle}
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          
          <SettingsItem
            icon={<ChangePasswordIcon width={20} height={20} />}
            title="Change password"
            onPress={() => navigation.navigate('ChangePasswordCurrent')}
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          
          <SettingsItem
            icon={<LogoutIcon width={20} height={20} />}
            title="Log out"
            onPress={() => handleOpenModalNotice('logout')}
          />
        </View>
      </View>

      {/* APP Section */}
      <View className="mt-8">
      <Text className="text-gray-22 text-xs font-normal font-int-regular uppercase tracking-wider px-5 mb-2">
          APP
        </Text>
        
        <View className="bg-[#20233b] mx-4 rounded-lg overflow-hidden">
          <SettingsItem
            icon={<LanguageIcon width={20} height={20} />}
            title="Language"
            subtitle="English"
            onPress={() => navigation.navigate('LanguageSettings' as never)}
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          
          <SettingsItem
            icon={<InfoIcon width={20} height={20} />}
            title="About AlemX"
            onPress={() => navigation.navigate('AboutAlemX')}
          />
          
          <View className="h-px bg-gray-700 mx-5" />
          
          <SettingsItem
            icon={<SupportIcon  width={20} height={20}/>}
            title="Support"
            onPress={() => navigation.navigate('Support' as never)}
          />
        </View>
      </View>

      {/* Delete Account */}
      <View className="mt-8 mb-8">
        <TouchableOpacity
          onPress={() => navigation.navigate('DeleteAccount')}
          className="flex-row items-center py-4 px-5 mx-4  bg-[#20233b] rounded-xl"
        >
          <View className="w-6 h-6 mr-4 items-center justify-center">
            <TrashIcon color="#ea580c" width={20} height={20} />
          </View>
          <Text className="font-inter text-base font-medium text-orange-600 flex-1">
            Delete account
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>

    {/* Confirmation Modal */}
    <GeneralModal
      isOpen={isVisibleNotice}
      setIsOpen={setIsVisibleNotice}
      title={ 'You\'re about to log out of your account. Are you sure?'}
      cancelText="Cancel"
      confirmText={'Log out'}
      onCancel={() => setIsVisibleNotice(false)}
      onConfirm={handleConfirm}
      confirmButtonColor={sheetType === 'delete' ? '#FF6B35' : '#FF6B35'}
    />
    
    {/* Old NoticeModal - Commented out */}
    {/* <NoticeModal
      isOpen={isVisibleNotice}
      setIsOpen={setIsVisibleNotice}
      title={
        sheetType === 'delete'
          ? 'You are going to delete your account. Are you sure?'
          : 'You are logging out. Are you sure?'
      }
      btnText={sheetType === 'delete' ? 'DELETE' : 'LOGOUT'}
      handleBtnClick={handleConfirm}
      type="bad"
    /> */}
  </SafeAreaView>
   )

}

export default MyProfileSettings;