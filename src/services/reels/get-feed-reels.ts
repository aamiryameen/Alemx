import {
  useInfiniteQuery,
  useMutation,
  useQueryClient
} from '@tanstack/react-query';

import client from 'lib/utils/client';
import { QUERY_KEYS } from '@lib/constants/query-keys';
import { FEED_REELS_LIMIT } from 'lib/constants/pagination';
import { FeedReelsData } from 'types/services/reels';
import { ReelsConfig } from './config';

async function fetchFeedReels({
  pageParam,
  type
}: {
  pageParam: number;
  type?: 'recommendation' | 'friends';
}): Promise<FeedReelsData> {
  try {
    const res = await client.get(`${ReelsConfig.feedReels}`, {
      params: {
        limit: FEED_REELS_LIMIT,
        page: pageParam || 1,
        ...(type && { filter_type: type })
      }
    });

    if (!res || !res.data) {
      console.log('fetchFeedReels: No response or data');
      throw new Error('No response from server');
    }

    if (res.data.success === false) {
      console.log('fetchFeedReels: Server returned success: false');
      throw new Error(res.data.error || 'Server error');
    }

    if (!res.data.data) {
      console.log('fetchFeedReels: No data in response');
      throw new Error('No data received from server');
    }

    return res.data as FeedReelsData;
  } catch (error: any) {
    console.log('fetchFeedReels error:', error);

    if (error?.response) {
      const status = error.response.status;
      const message =
        error.response.data?.error ||
        error.response.data?.message ||
        'Server error';

      console.log(`fetchFeedReels: Server error ${status}:`, message);
      throw new Error(`Server error (${status}): ${message}`);
    } else if (error?.request) {
      console.log('fetchFeedReels: Network error:', error.message);
      throw new Error('Network error: Unable to connect to server');
    } else {
      console.log('fetchFeedReels: Other error:', error.message);
      throw error;
    }
  }
}

export function useFeedReels(type?: 'recommendation' | 'friends') {
  return useInfiniteQuery<FeedReelsData, Error>({
    queryKey: [QUERY_KEYS.getFeedReels, type],
    queryFn: async ({ pageParam }) =>
      fetchFeedReels({ pageParam: (pageParam as number) || 1, type }),
    getNextPageParam: (lastPage, allPages) => {
      const pageSize = Array.isArray(lastPage?.data) ? lastPage.data.length : 0;

      if (pageSize < FEED_REELS_LIMIT) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    retry: 2,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  });
}

function useRefetchFeedReels(type?: 'recommendation' | 'friends') {
  const query = useFeedReels(type);
  console.log('query_refetch', query);
  return query;
}

export async function fetchPollById(pollId: number) {
  try {
    const res = await client.get(
      `${ReelsConfig.getPollAnswer}/?poll_id=${pollId}`
    );

    if (!res || !res.data) {
      console.log('fetchPollById: No response or data');
      throw new Error('No response from server');
    }

    if (res.data.success === false) {
      console.log('fetchPollById: Server returned success: false');
      throw new Error(res.data.error || 'Server error');
    }

    return res.data;
  } catch (error: any) {
    console.log('fetchPollById error:', error);

    if (error?.response) {
      const status = error.response.status;
      const message =
        error.response.data?.error ||
        error.response.data?.message ||
        'Server error';

      console.log(`fetchPollById: Server error ${status}:`, message);
      throw new Error(`Server error (${status}): ${message}`);
    } else if (error?.request) {
      console.log('fetchPollById: Network error:', error.message);
      throw new Error('Network error: Unable to connect to server');
    } else {
      console.log('fetchPollById: Other error:', error.message);
      throw error;
    }
  }
}

export async function addPollAnswer(pollId: number, answerId: number) {
  try {
    const res = await client.post(
      `${ReelsConfig.createAnswerPoll}/?poll_id=${pollId}&answer_id=${answerId}`
    );

    if (!res || !res.data) {
      console.log('addPollAnswer: No response or data');
      throw new Error('No response from server');
    }

    if (res.data.success === false) {
      console.log('addPollAnswer: Server returned success: false');
      throw new Error(res.data.error || 'Server error');
    }

    return res.data;
  } catch (error: any) {
    console.log('addPollAnswer error:', error);

    if (error?.response) {
      const status = error.response.status;
      const message =
        error.response.data?.error ||
        error.response.data?.message ||
        'Server error';

      console.log(`addPollAnswer: Server error ${status}:`, message);
      throw new Error(`Server error (${status}): ${message}`);
    } else if (error?.request) {
      // Помилка мер  ежі
      console.log('addPollAnswer: Network error:', error.message);
      throw new Error('Network error: Unable to connect to server');
    } else {
      console.log('addPollAnswer: Other error:', error.message);
      throw error;
    }
  }
}

function usePollVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      pollId,
      answerId
    }: {
      pollId: number;
      answerId: number;
    }) => {
      try {
        await addPollAnswer(pollId, answerId);
        return await fetchPollById(pollId);
      } catch (error) {
        console.log('usePollVote mutationFn error:', error);
        throw error;
      }
    },
    onSuccess: async (updatedPoll, variables) => {
      try {
        queryClient.setQueriesData(
          { queryKey: [QUERY_KEYS.getFeedReels] },
          (oldData: any) => {
            if (!oldData) return oldData;

            return {
              ...oldData,
              pages: oldData.pages.map((page: any) => ({
                ...page,
                data: page.data.map((reel: any) => {
                  if (reel.poll?.id === variables.pollId) {
                    const selectedAnswer = reel.poll.answers?.find(
                      (answer: any) => answer.id === variables.answerId
                    );
                    const userAnswers = selectedAnswer
                      ? [
                          {
                            id: variables.answerId,
                            answer: selectedAnswer.answer
                          }
                        ]
                      : [];

                    return {
                      ...reel,
                      poll: {
                        ...reel.poll,
                        user_answers: userAnswers,
                        is_answered: true,
                        total_answers: (reel.poll.total_answers || 0) + 1,
                        answers_percents: {
                          ...reel.poll.answers_percents,
                          [variables.answerId]: 100
                        }
                      }
                    };
                  }
                  return reel;
                })
              }))
            };
          }
        );

        await queryClient.refetchQueries({
          queryKey: [QUERY_KEYS.getFeedReels],
          type: 'active'
        });
      } catch (error) {
        console.log('usePollVote onSuccess error:', error);
      }
    },
    onError: error => {
      console.log('usePollVote onError:', error);
    }
  });
}

export default useRefetchFeedReels;
export { usePollVote };
