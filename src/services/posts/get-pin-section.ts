import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import type { PostData } from 'types/services/posts';

import { PostConfig } from './config';

async function getPinSections(section_id: string) {
  const res = await client.get(
    `${PostConfig.getPostsPinSection}?section_id=${section_id}`
  );

  if (res.data.success === false) {
    return {
      data: {
        posts: [],
        total_posts: 0
      }
    };
  }

  return res.data as {
    data: {
      posts: {
        id: 8;
        profile_id: 15;
        section_id: 7;
        post: PostData;
      }[];
      total_posts: number;
    };
  };
}

function usePinSectionPosts(sectionId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.getPinSections, sectionId],
    queryFn: () => getPinSections(sectionId),
    enabled: !!sectionId
  });
}

export default usePinSectionPosts;
