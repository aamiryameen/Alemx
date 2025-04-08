import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';

export interface NotificationsUserData {
  notify_likes: boolean;
  notify_comment_on_my_post: boolean;
  notify_reply_to_my_comment: boolean;
  notify_mention: boolean;
  notify_reaction_on_my_post: boolean;
  notify_new_sub: boolean;
  notify_important_events: boolean;
  notify_push_messages: boolean;
  notify_email: boolean;
}

export async function changeNotificationsUser(data: NotificationsUserData) {
  const res = await client.patch(UserConfig.changeNotificationsUser, data);
  return res.data;
}
