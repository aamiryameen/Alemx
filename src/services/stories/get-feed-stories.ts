import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { UserConfig } from 'services/user/config';
import { StoryConfig } from './config';
import { boolean } from 'zod';

export interface StoryItemData {
  profile: {
    id: number;
    user_id: string;
    username: string;
    nickname: string;
    profile_photo: string | null;
  };
  id: number;
  story_id: string;
  story_images: {
    story_id: number;
    image_id: number;
    images: {
      id: number;
      is_paid: boolean;
      filters: string;
      image_url: string;
    };
  }[];
}

async function getFeedStories() {
  try {
    const res = await client.get(StoryConfig.feedStories);
    if (res.data.success === false) {
      return {
        data: [],
        success: boolean
      };
    }
    console.log(
      'res.data.st: =======================' +
        JSON.stringify(res.data.data.length, null, 2)
    );

    return res.data as {
      data: StoryItemData[];
      success: boolean;
    };
  } catch (error) {
    console.log('getFeedStories error', error);
  }
}

function useFeedStories() {
  return useQuery({
    queryKey: [QUERY_KEYS.feedStories],
    queryFn: () => getFeedStories()
  });
}

export default useFeedStories;
