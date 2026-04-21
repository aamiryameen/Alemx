import client from 'lib/utils/client';
import { AllPostData } from 'types/services/posts';
import { PostConfig } from './config';

export async function getPosts(): Promise<AllPostData> {
  const res = await client.get(PostConfig.getOnePost);
  return res.data;
}
