import React from 'react';
import { ScrollView, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import useUser from 'store/user';
import Avatar from 'components/avatar';
import TabButton from 'components/tab-button';
import IconButton from 'components/icon-button';
import Title from 'components/typography/title';
import ProfilePosts from 'components/profile-posts';
import ProfileInfoItem from 'components/profile-info-item';
import StyledFastImage from 'components/styled/fast-image';
import TextPrimary from 'components/typography/text-primary';
import type{ MyProfileStackScreenProps } from 'types/navigation';
import EditIcon from 'assets/svgs/edit.svg';



function MyProfileScreen({ navigation }: MyProfileStackScreenProps<'Profile'>) {
  const user = useUser(state => state.user);

  function handleNavigatePress(route: 'EditProfile' | 'MyFollowings' | 'MyFollowers') {
    navigation.navigate(route);
  }

  return (
    <SafeAreaView className='flex-1' edges={['bottom', 'left', 'right']}>
      <StatusBar
        translucent
        backgroundColor='transparent'
      />
      <ScrollView className='flex-1' bounces={false}>
        <StyledFastImage
          className='w-full h-[290px] rounded-b-2xl'
          source={user?.wallpaper ? { uri: user?.wallpaper} : require('assets/images/profile-banner.png')}
        />
        <IconButton
          onPress={() => handleNavigatePress('EditProfile')}
          className='w-10 h-10 absolute top-[230px] right-4 bg-secondary-bg rounded-full'
        >
          <EditIcon />
        </IconButton>
        <View className='bottom-[43px]'>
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
              info={`${user?.followers ?? 0}`}
              onPress={() => handleNavigatePress('MyFollowers')}
            />
            <ProfileInfoItem
              title='Following'
              info={`${user?.followings ?? 0}`}
              onPress={() => handleNavigatePress('MyFollowings')}
            />
            <ProfileInfoItem
              disabled
              title='Total earnings'
              info={`${user?.total_earned ?? 0} $ALEM`}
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
    </SafeAreaView>
  );
}

export default MyProfileScreen;
