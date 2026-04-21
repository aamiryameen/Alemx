import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

async function follow(userId: string) {
  const res = await client.post(`${UserConfig.follow}/${userId}`);

  return res.data;
}

function useFollow() {
  return useMutation({
    mutationFn: follow
  });
}

export default useFollow;
