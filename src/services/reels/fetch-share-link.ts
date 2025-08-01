import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export async function fetchShareReelLink(reel_id: string) {
  const res = await client.get(`${ReelsConfig.shareLink}${reel_id}`);
  return res.data as {
    success: boolean;
    data: {
      url: string;
    };
  };
}

export async function fetchShareReelLinkToStory({
  reel_id,
  additional_text,
  x_coordinate,
  y_coordinate
}: {
  reel_id: string;
  additional_text: string;
  x_coordinate: number;
  y_coordinate: number;
}) {
  const data = {
    reel_id,
    additional_text,
    allow_comments: true,
    x_coordinate: x_coordinate || 0,
    y_coordinate: y_coordinate || 0
  };
  const res = await client.post(`${ReelsConfig.shareLinkToStory}`, data);
  return res.data as {
    success: boolean;
    data: {
      url: string;
    };
  };
}

export async function fetchStoryById(story_id: string) {
  const res = await client.get(`${ReelsConfig.getStoryById}${story_id}`);
  return res.data as {
    success: boolean;
    data: {
      url: string;
    };
  };
}
