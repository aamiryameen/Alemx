import client from 'lib/utils/client';
import { AdvConfig } from './config';
import { AdvData } from 'types/form/adv-form';

export async function createAdv(data: AdvData) {
  const res = await client.post(AdvConfig.createAdv, JSON.stringify(data));
  return res;
}
