import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

async function unfollow(userId: string) {
  console.log('userId', userId);

  try {
    const res = await client.post(`${UserConfig.unfollow}/${userId}`);
    console.log('res', res.data);
  } catch (error) {
    console.log('error', error);
  }
}

function useUnfollow() {
  return useMutation({
    mutationFn: unfollow
  });
}

export default useUnfollow;
