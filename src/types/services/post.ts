export interface PostType {
  id: string;
  text?: string;
  imageUrl?: string;
  videoUrl?: string;
}

export interface AddPostSendData {
  is_paid: boolean;
  images: number[];
  caption?: string;
  hashtags?: string[];
  location?: {
    name: string;
    city: string;
    state: string;
    country: string;
    latitude: number;
    longitude: number;
  } | null;
  price?: number;
  asset?: string;
  paid_caption?: string;
  allow_comments: boolean;
  display_mode: 'grid' | 'carousel';
}

export interface EditPostDataSend {
  caption: string;
  allow_comments: boolean;
  post_images: (
    | {
        id: number;
        image_id: number;
        post_id: number;
        images: {
          id: number;
          is_paid?: boolean;
          filter?: string | null;
          image_url?: string;
          payment_data?: {
            price?: number | null;
            asset?: string | null;
          };
        };
      }
    | {
        images: {
          id: number;
        };
      }
  )[];
  hashtags: string[];
  location: string | null;
  is_paid: boolean;
}
