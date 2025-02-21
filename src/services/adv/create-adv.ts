import client from 'lib/utils/client';
import { AdvConfig } from './config';

export async function createAdv(data: any) {
  const res = await client.post(AdvConfig.createAdv, JSON.stringify(data));
  return res;
}
