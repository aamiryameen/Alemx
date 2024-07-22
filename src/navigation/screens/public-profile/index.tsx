import React from 'react';
import { View, StatusBar, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Avatar from 'components/avatar';
import TabButton from 'components/tab-button';
import Title from 'components/typography/title';
import PublicProfileFollowButton from './follow';
import ProfilePosts from 'components/profile-posts';
import LoadingModal from 'components/modals/loading';
import ProfileInfoItem from 'components/profile-info-item';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import useProfileById from 'services/user/use-profile-by-id';
import type { RootStackScreenProps } from 'types/navigation';


function PublicProfileScreen({ route }: RootStackScreenProps<'PublicProfile'>) {
  const id = route.params.id;

  const user = useUser(state => state.user);
  const { data: publicUser, isLoading } = useProfileById(id);

  const isOwner = user?.id == id;

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar
        translucent
        backgroundColor='transparent'
      />
      {isLoading && <LoadingModal />}
      {!isLoading && publicUser && (
        <ScrollView className='flex-1'>
          <StyledFastImage
            className='w-full h-[290px] rounded-b-2xl'
            source={publicUser?.wallpaper ? { uri: publicUser?.wallpaper} : require('assets/images/profile-banner.png')}
          />
          <View className='bottom-[43px]'>
            {!isOwner && (
              <PublicProfileFollowButton
                userId={id}
                username={publicUser?.username}
                isFollowing={publicUser?.is_following}
              />
            )}
            <Avatar
              className='w-[86px] h-[86px] self-center'
              source={{ uri: publicUser?.profile_photo }}
              circleType='default'
            />
            <Title className='text-2xl text-center mt-5'>
              {publicUser?.username}dsfsdfsd
            </Title>
            <TextPrimary className='text-center text-light-blue mt-2 mb-5'>
              @{publicUser?.nickname}
            </TextPrimary>
            <View className='flex-row items-center justify-center space-x-1'>
              <ProfileInfoItem
                title='Followers'
                info={`${publicUser.followers ?? 0}`}
              />
              <ProfileInfoItem
                title='Following'
                info={`${publicUser.followings ?? 0}`}
              />
              <ProfileInfoItem
                title='Total earnings'
                info='$0'
              />
              <ProfileInfoItem
                title='Last month'
                info='$0'
              />
            </View>
            <View className='flex-row items-center justify-center space-x-5 mt-10 mb-7'>
              <TabButton
                text='All posts'
                selected
                count={0}
              />
              <TabButton
                text='Pictures'
                selected={false}
                count={0}
              />
              <TabButton
                text='Videos'
                selected={false}
                count={0}
              />
            </View>
            <ProfilePosts />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

export default PublicProfileScreen;
