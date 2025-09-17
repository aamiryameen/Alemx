export interface PostData {
  id: number;
  caption: string;
  hashtags: string[];
  paid_caption: string | null;
  allow_comments: boolean;
  created: string;
  status: string;
  post_id: string;
  user_id: number;
  view_count: number;
  total_likes: number;
  total_comments: number;
  total_reposts: number;
  is_liked: boolean;
  location: {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  };
  is_saved: boolean;
  is_ads: boolean;
  is_rec: boolean;
  is_pin: boolean;
  updated: string;
  profile_data: {
    user_id: string;
    username: string;
    nickname: string;
    profile_photo: string | null;
    is_stared: boolean;
    is_followed: boolean;
  };
  post_images: {
    id: number;
    image_id: number;
    post_id: number;
    images: {
      id: number;
      is_paid: boolean;
      filters: string | null;
      image_url: string;
      payment_data: {
        price: number | null;
        asset: string | null;
      };
    };
  }[];
  mentioned_users?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

export interface UserPostData {
  success: boolean;
  data: {
    posts: PostData[];
    total_posts: number;
  };
}

export interface SearchPostsData {
  success: boolean;
  posts: {
    data: PostData[];
  };
  total: number;
}

export interface SavedPostData {
  success: boolean;
  data: {
    // posts: PostData[];
    posts: {
      id: number;
      post_id: number;
      profile_id: number;
      post: PostData;
    }[];
    total_posts: number;
  };
}

export interface FeedPostsData {
  success: boolean;
  data: {
    posts: PostData[];
    total_posts: number;
  };
}

export interface OnePostData {
  success: boolean;
  data: {
    post: PostData;
  };
}

export interface AllPostData{
  success: boolean;
  data: {
    posts: PostData[];
  };
}
