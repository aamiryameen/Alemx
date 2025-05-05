import { REPLY_COMMENTS_LIMIT } from 'lib/constants/pagination';
import client from 'lib/utils/client';
import { ReelsConfig } from './config';

export const fetchReelsReplyComments = async (
  comment_id: number,
  page: number = 1
): Promise<any[]> => {
  try {
    const res = await client.get(
      `${ReelsConfig.gerReplyReelsComments}${comment_id}?page=${page}&limit=${REPLY_COMMENTS_LIMIT}`
    );

    if (res.data === undefined || res.data === null) {
      return [];
    }

    return res.data;
  } catch (error) {
    console.error('Error fetching comments:', error);
    return [];
  }
};

export const refetchComments = async (comment_id: number): Promise<any[]> => {
  return await fetchReelsReplyComments(comment_id, 1);
};

export const loadMoreComments = async (
  comment_id: number,
  currentPage: number
): Promise<any[]> => {
  return await fetchReelsReplyComments(comment_id, currentPage);
};

export async function replyReelsComment(comment_id: number, page: number) {
  const res = await client.get(
    `${ReelsConfig.gerReplyReelsComments}${comment_id}?page=${page}&limit=${REPLY_COMMENTS_LIMIT}`
  );
  return res;
}
