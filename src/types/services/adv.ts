import { PostData } from './posts';

interface LocationData {
  name: string | null | undefined;
  city: string | null | undefined;
  state: string | null | undefined;
  country: string | null | undefined;
  latitude: string | null | undefined;
  longitude: string | null | undefined;
}

export interface GetOneAdv {
  success: boolean;
  data: {
    id: number;
    post: PostData;
    campaign_name: string;
    unique_users: number;
    target_action: 'REACH' | 'ENGAGEMENT' | 'GO TO PROFILE';
    times_to_repeat: 'ONCE' | 'TWICE A WEEK' | 'THREE TIMES A WEEK';
    gender: 'ALL' | 'MALE' | 'FEMALE';
    place_to_publish: 'FEED' | 'POST' | 'STORY';
    interests:
      | {
          interests: string[];
        }
      | {};
    user_location: string;
    min_age: number;
    max_age: number;
    created_at: Date;
    updated_at: Date;
    status: 'DRAFT';
    changed_status: 'NOT_CHANGED';
  };
}

export interface AddAdvDataSend {
  post: {
    caption: string;
    hashtags: string[];
    location: LocationData | null;
    paid_caption: number | null;
    allow_comments: boolean;
    images: number[];
  };
  campaign_name: string;
  unique_users: number;
  target_action: 'REACH' | 'ENGAGEMENT' | 'GO TO PROFILE';
  times_to_repeat: 'ONCE' | 'TWICE A WEEK' | 'THREE TIMES A WEEK';
  gender: 'ALL' | 'MALE' | 'FEMALE';
  place_to_publish: 'FEED' | 'POST' | 'STORY';
  interests:
    | {
        interests: string[];
      }
    | {};
  user_location: string;
  min_age: number;
  max_age: number;
  status: 'DRAFT';
}

export interface EditAdvDataSend {
  post: {
    caption: string;
    hashtags: string[];
    location: LocationData | null;
    paid_caption: number | null;
    allow_comments: boolean;
    post_images: any[];
  };
  campaign_name: string;
  unique_users: number;
  target_action: 'REACH' | 'ENGAGEMENT' | 'GO TO PROFILE';
  times_to_repeat: 'ONCE' | 'TWICE A WEEK' | 'THREE TIMES A WEEK';
  gender: 'ALL' | 'MALE' | 'FEMALE';
  place_to_publish: 'FEED' | 'POST' | 'STORY';
  interests:
    | {
        interests: string[];
      }
    | {};
  user_location: string;
  min_age: number;
  max_age: number;
  status: 'DRAFT';
}
