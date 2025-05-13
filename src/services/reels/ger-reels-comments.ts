import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { COMMENTS_LIMIT } from 'lib/constants/pagination';
import { ReelsConfig } from './config';

export interface Comment {
  id: number;
  user_id: string;
  user_photo: string;
  comment_text: string;
  created_at: string;
  likes_count: number;
  reply_count: number;
  user_name: string;
  nickname: string;
  is_liked: boolean;
  comment_id: number;
  username: string;
  comment_media: any;
  is_my_comment: boolean;
  mentions?: Record<
    string,
    {
      profile_id: string;
      nickname: string;
    }
  >;
}

interface ReelsCommentsResponse {
  total_comments: number;
  comments: Comment[];
  is_my_reel: boolean;
}

interface FetchReelsCommentsParams {
  pageParam: number;
  reelsId: string;
  sortBy: string;
}

async function fetchReelsComments({
  pageParam,
  reelsId,
  sortBy
}: FetchReelsCommentsParams): Promise<ReelsCommentsResponse> {
  const res = await client.get(
    `${
      ReelsConfig.gerReelsComments
    }${reelsId}?sort_by=${sortBy}&limit=${COMMENTS_LIMIT}0&page=${
      pageParam || 1
    }`
  );

  return res.data as ReelsCommentsResponse;
}

function useReelsComments(
  reelsId: string,
  sortBy: string,
  isSheetOpen: boolean
) {
  return useInfiniteQuery<ReelsCommentsResponse, Error>({
    queryKey: [QUERY_KEYS.getReelsComments, reelsId, sortBy],
    queryFn: async ({ pageParam }) =>
      fetchReelsComments({
        pageParam: (pageParam as number) || 1,
        reelsId,
        sortBy
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage || lastPage.comments.length < COMMENTS_LIMIT)
        return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    enabled: isSheetOpen,
    retry: false
  });
}

function useRefetchReelsComments(
  reelsId: string,
  sortBy: string,
  isSheetOpen: boolean
) {
  const query = useReelsComments(reelsId, sortBy, isSheetOpen);

  const refetchReelsComments = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch reels comments:', error);
    }
  };

  return {
    ...query,
    refetchReelsComments
  };
}

export default useRefetchReelsComments;
