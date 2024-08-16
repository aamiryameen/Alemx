import { useMutation } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';


async function checkCurrentPassword(current_password: string) {
  await client.post(UserConfig.verifyChangePassword, { current_password });
}

function useCheckCurrentPassword() {
  return useMutation({
    mutationFn: checkCurrentPassword,
  });
}

export default useCheckCurrentPassword;
