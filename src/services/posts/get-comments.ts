import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { COMMENTS_LIMIT } from 'lib/constants/pagination';

interface Comment {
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

interface PostCommentsResponse {
  total_comments: number;
  comments: Comment[];
  is_my_post: boolean;
}

interface FetchPostCommentsParams {
  pageParam: number;
  postId: number;
  sortBy: string;
}

async function fetchPostComments({
  pageParam,
  postId,
  sortBy
}: FetchPostCommentsParams): Promise<PostCommentsResponse> {
  const res = await client.get(`${UserConfig.postComments}${postId}/`, {
    params: {
      limit: COMMENTS_LIMIT,
      page: pageParam || 1,
      sort_by: sortBy
    }
  });

  return res.data as PostCommentsResponse;
}

function usePostComments(postId: number, sortBy: string, isSheetOpen: boolean) {
  return useInfiniteQuery<PostCommentsResponse, Error>({
    queryKey: [QUERY_KEYS.getPostComments, postId, sortBy],
    queryFn: async ({ pageParam }) =>
      fetchPostComments({
        pageParam: (pageParam as number) || 1,
        postId,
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

function useRefetchPostComments(
  postId: number,
  sortBy: string,
  isSheetOpen: boolean
) {
  const query = usePostComments(postId, sortBy, isSheetOpen);

  const refetchPostComments = async () => {
    try {
      await query.refetch();
    } catch (error) {
      console.error('Failed to refetch post comments:', error);
    }
  };

  return {
    ...query,
    refetchPostComments
  };
}

export default useRefetchPostComments;
