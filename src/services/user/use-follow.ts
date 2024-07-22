import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';


async function follow(userId: string) {
  await client.post(`${UserConfig.follow}/${userId}`);
}

function useFollow() {
  return useMutation({
    mutationFn: follow,
  });
}

export default useFollow;
