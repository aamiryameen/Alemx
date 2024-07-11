import React from 'react';
import {
  View,
  StatusBar,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from 'lib/colors';
import Avatar from 'components/avatar';
import useToggle from 'hooks/useToggle';
import TabButton from 'components/tab-button';
import Title from 'components/typography/title';
import ProfilePosts from 'components/profile-posts';
import LoadingModal from 'components/modals/loading';
import ProfileInfoItem from 'components/profile-info-item';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import useProfileById from 'services/user/use-profile-by-id';
import type { RootStackScreenProps } from 'types/navigation';
import PlusIcon from 'assets/svgs/plus.svg';
import CheckIcon from 'assets/svgs/check-small.svg';


function PublicProfileScreen({ route }: RootStackScreenProps<'PublicProfile'>) {
  const id = route.params.id;
  const { data: user, isLoading } = useProfileById(id);
  const [isFollowing, toggleIsFollowing] = useToggle(false);

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar
        translucent
        backgroundColor='transparent'
      />
      {isLoading && <LoadingModal />}
      {!isLoading && user && (
        <ScrollView className='flex-1'>
          <StyledFastImage
            className='w-full h-[290px] rounded-b-2xl'
            source={user?.wallpaper ? { uri: user?.wallpaper} : require('assets/images/profile-banner.png')}
          />
          <View className='bottom-[43px]'>
            <TouchableOpacity
              onPress={toggleIsFollowing}
              className={`
                absolute top-14 right-2 flex-row items-center justify-center w-28 py-1.5 rounded-lg
                ${!isFollowing && 'bg-blue-500'}
              `}
            >
              {isFollowing ? <CheckIcon stroke={COLORS.white} /> : <PlusIcon />}
              <TextPrimary className='ml-1.5'>
                {isFollowing ? 'Following' : 'Follow'}
              </TextPrimary>
            </TouchableOpacity>
            <Avatar
              className='w-[86px] h-[86px] self-center'
              source={{ uri: user?.profile_photo }}
              circleType='default'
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
                info='0'
              />
              <ProfileInfoItem
                title='Following'
                info='0'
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
