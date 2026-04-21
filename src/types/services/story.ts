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
  total_likes: number;
  total_comments: number;
  is_liked: boolean;
  story_images: {
    story_id: number;
    image_id: number;
    images: {
      id: number;
      is_paid: boolean;
      filters: string;
      image_url: string;
      image_texts?: {
        text_id: number;
        image_id: number;
        id: number;
        texts: {
          text: string;
          y_align: number;
          x_align: number;
          id: number;
          status: string;
        };
      }[];
    };
  }[];
  story_music: {
    id: number;
    music_url: string;
    created: Date;
    status: string;
  }[];
  allow_comments: boolean;
}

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
