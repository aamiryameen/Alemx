import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { PostData } from 'types/services/posts';

async function getPinSections(section_id: string) {
  const res = await client.get(
    `${UserConfig.getPostsPinSection}?section_id=${section_id}`,
  );

  if (res.data.success === false) {
    return [];
  }

  return res.data as {
    posts: PostData[];
    total_posts: number;
  }[];
}

function usePinSectionPosts(sectionId: string) {
  return useQuery({
    queryKey: [QUERY_KEYS.getPinSections, sectionId],
    queryFn: () => getPinSections(sectionId),
    enabled: !!sectionId,
  });
}

export default usePinSectionPosts;
