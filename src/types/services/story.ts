export interface StoryData {
  profile: {
    id: number;
    user_id: string;
    username: string;
    nickname: string;
    profile_photo: string;
  };
  stories: StoryDataItem[];
}

export interface StoryDataItem {
  id: number;
  story_id: string;
  location: {
    name: string | null | undefined;
    city: string | null | undefined;
    state: string | null | undefined;
    country: string | null | undefined;
    latitude: string | null | undefined;
    longitude: string | null | undefined;
  } | null;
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
  story_music: {
    id: number;
    music_url: string;
    created: Date;
    status: string;
  }[];
}
