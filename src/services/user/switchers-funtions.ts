import client from 'lib/utils/client';
import { UserConfig } from './config';

export async function useSwitchPrivateProfile() {
  const res = await client.patch(UserConfig.switcherPrivateProfile);

  const { data } = res.data as {
    data: string;
    success: boolean;
  };

  return data;
}
