import React, { useEffect, useState } from 'react';

import { Text, TouchableOpacity, View } from 'react-native';

import UserFollow from 'assets/svgs/user-follow.svg';

import Toast from 'react-native-toast-message';

import useUser from 'store/user';

import { getProfile } from 'services/user';
import useFollow from 'services/user/use-follow';
import useUnfollow from 'services/user/use-unfollow';
import useProfileById from 'services/user/use-profile-by-id';
import useMyFollowings from 'services/user/use-my-followings';

import LoadingModal from 'components/modals/loading';

import { showErrorToast, showSuccessToast } from 'lib/utils/toast';

interface Props {
  userId: string;
  username: string;
  isFollowing: boolean;
  isMessageNotAllowed: boolean;
}

interface ApiError extends Error {
  response?: {
    data?: {
      error?: string;
    };
  };
}

function PublicProfileFollowButton({ userId, isFollowing, username, isMessageNotAllowed }: Props) {
  const setUser = useUser(state => state.setUser);

  const { mutate: follow, isPending: followPending } = useFollow();

  const { mutate: unfollow, isPending: unfollowPending } = useUnfollow();

  const { refetch: refetchFollowings } = useMyFollowings();
  const { refetch: refetchPublicProfile } = useProfileById({ id: userId });

  function handlePress() {
    const changeFollowFunc = isFollowing ? unfollow : follow;

    changeFollowFunc(userId, {
      onSuccess: async () => {
        refetchPublicProfile();
        refetchFollowings();

        // showSuccessToast(
        //   isFollowing
        //     ? `${username} unfollowed`
        //     : `Now you are following ${username}`
        // );

        const res = await getProfile();

        if (res?.success && res?.data) {
          setUser(res.data);
        }
      },
      onError: (error: ApiError) => {
        const errorMessage =
          error.response?.data?.error || 'An unknown error occurred.';
        showErrorToast(errorMessage);
      }
    });
  }

  return (
    <>
      {(followPending || unfollowPending) && <LoadingModal />}
      <TouchableOpacity
        className={`${isFollowing ?
           'bg-gray-2 px-5 rounded-xl flex-row gap-2 py-4 px-7 pb-3 ml-4 justify-center items-center' :
            'bg-gray-2 px-7 rounded-xl flex-row gap-2 py-2 pb-4 px-8 justify-center items-center'}
              ${isMessageNotAllowed ? 'bg-red-11 px-[102px] py-2 pt-2 ml-4' : ''}`}
        onPress={handlePress}>
          <UserFollow />
        <Text className='font-int-regular text-[13px] font-normal text-lm-primary'>
          {isFollowing ? 'Unfollow' : 'Follow'}
        </Text>
      </TouchableOpacity>
    </>
  );
}

export default PublicProfileFollowButton;
