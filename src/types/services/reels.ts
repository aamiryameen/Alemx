export interface ReelsData {
  id: number;
  reel_id: string;
  location: {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  } | null;
  total_likes: number;
  total_comments: number;
  total_views: number;
  total_shares: number;
  is_liked: boolean;
  allow_comments: boolean;
  reel_images: {
    reel_id: number;
    image_id: number;
    images: {
      id: number;
      is_paid: boolean;
      filters: string;
      image_url: string;
    };
  }[];
  reel_music: any;
  created: string;
  profile: {
    id: number;
    user_id: string;
    username: string;
    nickname: string;
    profile_photo: string;
  };
  mentioned_users?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
  caption: string;
  taggedUsers: {
    id: string;
    nickname: string;
    profile_photo: string;
  }[];
}

export interface FeedReelsData {
  success: boolean;
  data: ReelsData[];
}
