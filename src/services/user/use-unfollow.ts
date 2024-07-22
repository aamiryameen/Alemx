import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';


async function unfollow(userId: string) {
  await client.post(`${UserConfig.unfollow}/${userId}`);
}

function useUnfollow() {
  return useMutation({
    mutationFn: unfollow,
  });
}

export default useUnfollow;
