import { useInfiniteQuery } from '@tanstack/react-query';
import client from 'lib/utils/client';
import { QUERY_KEYS } from 'lib/constants/query-keys';
import { COMMENTS_LIMIT } from 'lib/constants/pagination';
import { ReelsConfig } from './config';
import type { CommentsItemData } from 'components/comments-reels';

interface FetchReelsCommentsParams {
  pageParam: number;
  reelsId: string;
  sort: string;
}

interface ReelsCommentsResponse {
  comments: CommentsItemData[];
  total_comments: number;
}

async function fetchReelsComments({
  pageParam,
  reelsId,
  sort
}: FetchReelsCommentsParams): Promise<ReelsCommentsResponse> {
  try {
    const res = await client.get(
      `${ReelsConfig.gerReelsComments}${reelsId}?page=${
        pageParam || 1
      }&limit=${COMMENTS_LIMIT}&sort=${sort}`
    );

    return {
      comments: Array.isArray(res.data?.comments) ? res.data.comments : [],
      total_comments: res.data?.total_comments || 0
    };
  } catch (error) {
    console.error('Error fetching reels comments:', error);
    return {
      comments: [],
      total_comments: 0
    };
  }
}

function useReelsComments(reelsId: string, sort: string, isSheetOpen: boolean) {
  return useInfiniteQuery<ReelsCommentsResponse, Error>({
    queryKey: [QUERY_KEYS.getReelsComments, reelsId, sort],
    queryFn: async ({ pageParam = 1 }) =>
      fetchReelsComments({
        pageParam: Number(pageParam),
        reelsId,
        sort
      }),
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.comments || lastPage.comments.length < COMMENTS_LIMIT)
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
  sort: string,
  isSheetOpen: boolean
) {
  const query = useReelsComments(reelsId, sort, isSheetOpen);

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
