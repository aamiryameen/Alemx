import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';

import { StoryConfig } from './config';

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
        success: false
      };
    }

    if (!res.data.data) {
      return {
        data: [],
        success: true
      };
    }
    return res.data as {
      data: StoryItemData[];
      success: boolean;
    };
  } catch (error) {
    console.log('getFeedStories error', error);
    return {
      data: [],
      success: false
    };
  }
}

function useFeedStories() {
  return useQuery({
    queryKey: [QUERY_KEYS.feedStories],
    queryFn: () => getFeedStories()
  });
}

export default useFeedStories;
