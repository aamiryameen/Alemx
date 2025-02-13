import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PostConfig } from './config';
import { OnePostData } from 'types/services/posts';

async function getChatPost(post_id: number) {
  const res = await client.get(`${PostConfig.getOnePost}/${post_id}`);

  if (res.data.success === false) {
    return undefined;
  }

  return res.data as OnePostData;
}

function useGetChatPost(post_id: number) {
  return useQuery({
    queryKey: [QUERY_KEYS.customLink],
    queryFn: () => getChatPost(post_id)
  });
}

export default useGetChatPost;
