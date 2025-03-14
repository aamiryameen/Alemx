import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { StoryConfig } from './config';

export const fetchReplyStoryComments = async (
  comment_id: number,
  page: number = 1
): Promise<any[]> => {
  try {
    const res = await client.get(
      `${StoryConfig.getStoryReplyComments}${comment_id}/`,
      {
        params: {
          limit: REPLY_COMMENTS_LIMIT,
          page: page
        }
      }
    );

    if (res.data === undefined || res.data === null) {
      console.error('API returned undefined or null response:', res);
      return [];
    }

    console.log(`Fetched ${res.data.length} replies for comment ${comment_id}`);
    return res.data;
  } catch (error) {
    console.error('Error fetching comments:', error);
    return [];
  }
};

export const refetchStoryComments = async (
  comment_id: number
): Promise<any[]> => {
  return await fetchReplyStoryComments(comment_id, 1);
};

export const loadMoreStoryComments = async (
  comment_id: number,
  currentPage: number
): Promise<any[]> => {
  console.log(
    `Loading more comments for comment ${comment_id}, page ${currentPage + 1}`
  );
  return await fetchReplyStoryComments(comment_id, currentPage);
};
