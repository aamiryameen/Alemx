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

export async function fetchShareReelLinkToStory(reel_id: string) {
  const data = {
    reel_id,
    additional_text: 'optional text',
    allow_comments: true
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
