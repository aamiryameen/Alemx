import React from 'react';
import { TouchableOpacity } from 'react-native';
import Toast from 'react-native-toast-message';

import { COLORS } from 'lib/colors';
import { showErrorToast } from 'lib/utils/toast';
import useFollow from 'services/user/use-follow';
import useUnfollow from 'services/user/use-unfollow';
import LoadingModal from 'components/modals/loading';
import TextPrimary from 'components/typography/text-primary';
import useProfileById from 'services/user/use-profile-by-id';
import PlusIcon from 'assets/svgs/plus.svg';
import CheckIcon from 'assets/svgs/check-small.svg';


interface Props {
  userId: string;
  username: string;
  isFollowing: boolean;
}

function PublicProfileFollowButton({ userId, isFollowing, username }: Props) {
  const {
    mutate: follow,
    isPending: followPending,
  } = useFollow();

  const {
    mutate: unfollow,
    isPending: unfollowPending,
  } = useUnfollow();

  const { refetch } = useProfileById(userId);

  function handlePress() {
    const changeFollowFunc = isFollowing ? unfollow : follow;

    changeFollowFunc(userId, {
      onSuccess: () => {
        refetch();

        Toast.show({
          type: 'success',
          text1: isFollowing ? `${username} unfollowed` : `Now you are following ${username}`,
        });
      },
      onError: (error) => {
        // @ts-ignore
        const errorMessage = error?.response?.data?.error;

        showErrorToast(errorMessage);
      },
    });
  }

  return (
    <>
      {(followPending || unfollowPending) && <LoadingModal />}
      <TouchableOpacity
        onPress={handlePress}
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
    </>
  );
}

export default PublicProfileFollowButton;
