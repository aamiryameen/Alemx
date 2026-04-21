import client from 'lib/utils/client';

import type { AddPostSendData } from 'types/services/post';

import { PostConfig } from './config';

export async function addPost(data: AddPostSendData) {
  const res = await client.post(PostConfig.createPost, JSON.stringify(data));
  return res;
}
