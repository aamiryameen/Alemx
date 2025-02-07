import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { PostConfig } from './config';

export const fetchReplyComments = async (
  comment_id: number,
  page: number = 1
): Promise<any[]> => {
  try {
    const res = await client.get(`${PostConfig.replyComments}${comment_id}/`, {
      params: {
        limit: REPLY_COMMENTS_LIMIT,
        page: page
      }
    });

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

export const refetchComments = async (comment_id: number): Promise<any[]> => {
  return await fetchReplyComments(comment_id, 1);
};

export const loadMoreComments = async (
  comment_id: number,
  currentPage: number
): Promise<any[]> => {
  console.log(
    `Loading more comments for comment ${comment_id}, page ${currentPage + 1}`
  );
  return await fetchReplyComments(comment_id, currentPage);
};
