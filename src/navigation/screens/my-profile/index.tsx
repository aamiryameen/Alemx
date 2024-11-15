import React, { useEffect, useState } from 'react';
import {
  View,
  StatusBar,
  ScrollView,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import {
  ALEMX_POINT_SYMBOL,
  ALEMX_REWARD_LABEL,
} from 'lib/constants/alemx-symbol';
import useUser from 'store/user';
import useToggle from 'hooks/useToggle';
import TabButton from 'components/tab-button';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import ProfilePosts from 'components/profile-posts';
import SuccessModal from 'components/modals/success-modal';
import ProfileInfoItem from 'components/profile-info-item';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import useWalletBalance from 'services/wallet/use-wallet-balance';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import { PROFILE_TAB_BUTTONS } from 'lib/constants/profile-tab-buttons';
import type { MyProfileStackScreenProps } from 'types/navigation';
import EditIcon from 'assets/svgs/edit.svg';
import EmailIcon from 'assets/svgs/email-sec.svg';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';


function MyProfileScreen({ navigation, route }: MyProfileStackScreenProps<'Profile'>) {
  const { top } = useSafeAreaInsets();
  const user = useUser(state => state.user);
  const [selectedTabId, setSelectedTabId] = useState(PROFILE_TAB_BUTTONS[0]?.id!);

  const { data } = useWalletBalance({
    asset_symbol: ALEMX_POINT_SYMBOL,
  });

  const balanceData = data?.data?.[0];
  const balance = balanceData?.funding_balance?.available_balance ?? 0;
  
  const [successModalVisible, toggleSuccessModalVisible] = useToggle(false);

  function handleNavigatePress(route: 'EditProfile' | 'MyFollowings' | 'MyFollowers' | 'Contact') {
    if (route === 'Contact') {
      navigation.navigate('ContactSupport', {
        screen: 'ContactForm',
      });
    } else {
      navigation.navigate(route);
    }
  }

  function handleSeePhoto() {
    navigation.navigate('ImageGallery', {
      images: [user?.profile_photo!],
    });
  }

  function handleBack() {
    navigation.goBack();
  }

  useEffect(() => {
    if (route.params?.sentContactEmail) {
      toggleSuccessModalVisible();
    }
  }, [route.params]);

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar
        translucent
        backgroundColor='transparent'
      />
      <ScrollView className='flex-1' bounces={false}>
        <StyledFastImage
          className='w-full h-[290px] rounded-b-2xl'
          source={user?.wallpaper ? { uri: user?.wallpaper} : require('assets/images/default-wallpaper.webp')}
        />
        <IconButton
          onPress={handleBack}
          style={{ top: top + 10 }}
          className='w-10 h-10 absolute left-4 bg-secondary-bg rounded-full'
        >
          <BackIcon />
        </IconButton>
        <IconButton
          onPress={() => handleNavigatePress('Contact')}
          className='w-10 h-10 absolute top-[230px] left-4 bg-secondary-bg rounded-full z-50'
        >
          <EmailIcon />
        </IconButton>
        <IconButton
          onPress={() => handleNavigatePress('EditProfile')}
          className='w-10 h-10 absolute top-[230px] right-4 bg-secondary-bg rounded-full z-50'
        >
          <EditIcon />
        </IconButton>
        <View className='bottom-[43px]'>
          <ProfileScreenAvatar
            category={user?.category!}
            onPress={handleSeePhoto}
            imageUrl={user?.profile_photo}
          />
          <Title className='text-2xl text-center mt-5'>
            {user?.username}
          </Title>
          <TextPrimary className='text-center text-light-blue mt-2 mb-5'>
            @{user?.nickname}
          </TextPrimary>
          <View className='flex-row items-center justify-center space-x-1'>
            <ProfileInfoItem
              title='Followers'
              info={`${user?.followers ?? 0}`}
              onPress={() => handleNavigatePress('MyFollowers')}
            />
            <ProfileInfoItem
              title='Following'
              info={`${user?.followings ?? 0}`}
              onPress={() => handleNavigatePress('MyFollowings')}
            />
            {/* <ProfileInfoItem
              disabled
              title='Balance'
              info={`${balance || 0} ${ALEMX_REWARD_LABEL}`}
            /> */}
          </View>
          <View className='flex-row items-center justify-between mt-10 mb-5 px-5'>
            {PROFILE_TAB_BUTTONS.map((tab) => (
              <TabButton
                key={tab.id}
                text={tab.text}
                selected={selectedTabId == tab.id}
                count={tab.id == PROFILE_TAB_BUTTONS[2]?.id ? 0 : 1}
                onPress={() => setSelectedTabId(tab.id)}
              />
            ))}
          </View>
          <ProfilePosts
            imageUrl={selectedTabId == PROFILE_TAB_BUTTONS[1]?.id ? user?.profile_photo : undefined }
          />
        </View>
      </ScrollView>
      <SuccessModal
        isVisible={successModalVisible}
        onClose={toggleSuccessModalVisible}
        message='Message successfully sent'
      />
    </SafeAreaView>
  );
}

export default MyProfileScreen;
