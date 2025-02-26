import { useQuery } from '@tanstack/react-query';

import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { StoryConfig } from './config';
import { boolean } from 'zod';

export interface StoryResponceImages {
  id: number;
  story_id: number;
  image_id: number;
  images: {
    id: number;
    is_paid: boolean;
    created: string;
    updated: string;
    image_url: string;
    filters: Record<string, unknown>;
    payment_data: Record<string, unknown>;
    image_texts: {
      text_id: number;
      image_id: number;
      id: number;
      texts: {
        text: string;
        x_align: number;
        y_align: number;
        id: number;
        status: string;
      };
    }[];
  };
}

export interface StoryResponceData {
  id: number;
  view_count: number;
  location_id: number | null;
  updated: string;
  story_id: string;
  user_id: number;
  created: string;
  status: string;
  story_musics: unknown[];
  story_images: StoryResponceImages[];
}

async function getMyStories() {
  const res = await client.get(`${StoryConfig.getStories}`);

  if (res.data.success === false) {
    return {
      data: [],
      success: boolean
    };
  }

  return res.data as {
    success: boolean;
    data: StoryResponceData[];
  };
}

function useMyStories() {
  return useQuery({
    queryKey: [QUERY_KEYS.getStories],
    queryFn: getMyStories
  });
}

export default useMyStories;
