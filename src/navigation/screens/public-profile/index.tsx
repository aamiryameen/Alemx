import React, {useCallback, useState} from 'react';
import {View, StatusBar, ScrollView, BackHandler} from 'react-native';
import {SafeAreaView, useSafeAreaInsets} from 'react-native-safe-area-context';
import {CommonActions, useFocusEffect} from '@react-navigation/native';

import useUser from 'store/user';
import TabButton from 'components/tab-button';
import Title from 'components/typography/title';
import IconButton from 'components/icon-button';
import PublicProfileFollowButton from './follow';
import {IS_ANDROID} from 'lib/constants/platform';
import LoadingModal from 'components/modals/loading';
import ProfileInfoItem from 'components/profile-info-item';
import StyledFastImage from 'components/styled/fast-image';
import {ALEMX_REWARD_LABEL} from 'lib/constants/alemx-symbol';
import TextPrimary from 'components/typography/text-primary';
import useProfileById from 'services/user/use-profile-by-id';
import ProfileScreenAvatar from 'components/profile-screen-avatar';
import {PROFILE_TAB_BUTTONS} from 'lib/constants/profile-tab-buttons';
import type {PublicProfileStackScreenProps} from 'types/navigation';
import BackIcon from 'assets/svgs/arrow-left-sec.svg';
import ProfilePictures from 'components/profile-pictures';

function PublicProfileScreen({
  route,
  navigation,
}: PublicProfileStackScreenProps<'Profile'>) {
  const id = route.params?.id;
  const save = route.params?.save;

  const [selectedTabId, setSelectedTabId] = useState(
    PROFILE_TAB_BUTTONS[0]?.id!,
  );

  const user = useUser(state => state.user);
  const {data: publicUser, isLoading} = useProfileById({id, save});

  const {top} = useSafeAreaInsets();

  const isOwner = user?.id == id;

  function handleAvatarPress() {
    navigation.navigate('ImageGallery', {
      images: [publicUser?.profile_photo!],
    });
  }

  function handleBack() {
    const canGoBack = navigation.canGoBack();

    if (canGoBack) {
      navigation.goBack();
    } else {
      handleBackToHome();
    }
  }
  function handleNavigatePress(route: 'Followings' | 'Followers') {
    navigation.navigate(route, {
      user_id: id,
    });
  }

  function handleBackToHome() {
    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [
          {
            name: 'BottomTabs',
            state: {
              index: 0,
              routes: [
                {
                  name: 'HomeStack',
                  state: {
                    index: 0,
                    routes: [{name: 'Home'}],
                  },
                },
              ],
            },
          },
        ],
      }),
    );
  }

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        const canGoBack = navigation.canGoBack();

        if (canGoBack) {
          return false;
        } else {
          handleBackToHome();
          return true;
        }
      };

      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );

      return () => subscription.remove();
    }, [navigation]),
  );

  return (
    <SafeAreaView className="flex-1" edges={['bottom', 'left', 'right']}>
      <StatusBar translucent backgroundColor="transparent" />
      {isLoading && <LoadingModal />}
      {!isLoading && publicUser && (
        <ScrollView className="flex-1" bounces={false}>
          <StyledFastImage
            className="w-full h-[290px] rounded-b-2xl"
            source={
              publicUser?.wallpaper
                ? {uri: publicUser?.wallpaper}
                : require('assets/images/default-wallpaper.webp')
            }
          />
          <IconButton
            onPress={handleBack}
            style={{top: top + (IS_ANDROID ? 10 : 0)}}
            className="w-10 h-10 absolute left-4 bg-secondary-bg rounded-full">
            <BackIcon />
          </IconButton>
          <View className="bottom-[43px]">
            {!isOwner && (
              <PublicProfileFollowButton
                userId={id}
                username={publicUser?.username}
                isFollowing={publicUser?.is_following}
              />
            )}
            <ProfileScreenAvatar
              onPress={handleAvatarPress}
              category={publicUser?.category}
              imageUrl={publicUser?.profile_photo}
            />
            <Title className="text-2xl text-center mt-5">
              {publicUser?.username}
            </Title>
            <TextPrimary className="text-center text-light-blue mt-2 mb-5">
              @{publicUser?.nickname}
            </TextPrimary>
            <View className="flex-row items-center justify-center space-x-1">
              <ProfileInfoItem
                title="Followers"
                info={`${publicUser.followers ?? 0}`}
                onPress={() => handleNavigatePress('Followers')}
              />
              <ProfileInfoItem
                title="Following"
                info={`${publicUser.followings ?? 0}`}
                onPress={() => handleNavigatePress('Followings')}
              />
              <ProfileInfoItem
                title="Balance"
                info={`${publicUser?.total_earned ?? 0} ${ALEMX_REWARD_LABEL}`}
              />
            </View>
            <View className="flex-row items-center justify-between mt-10 mb-5 px-5">
              {PROFILE_TAB_BUTTONS.map(tab => (
                <TabButton
                  key={tab.id}
                  text={tab.text}
                  selected={selectedTabId == tab.id}
                  count={tab.id == PROFILE_TAB_BUTTONS[2]?.id ? 0 : 1}
                  onPress={() => setSelectedTabId(tab.id)}
                />
              ))}
            </View>
            <ProfilePictures
              imageUrl={
                selectedTabId == PROFILE_TAB_BUTTONS[1]?.id
                  ? publicUser?.profile_photo
                  : undefined
              }
            />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

export default PublicProfileScreen;
