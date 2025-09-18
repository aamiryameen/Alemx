import client from 'lib/utils/client';
import { UserConfig } from './config';

export interface NotificationSubtypePayload {
  category_id: number;
  subtype_id: number;
  enabled: boolean;
}

// Notification categories and subtypes based on the table
export const NOTIFICATION_CATEGORIES = {
  FOLLOWERS: 1,
  POSTS: 3,
  MULTIPLE: 'multiple' // For important events that span multiple categories
} as const;

export const NOTIFICATION_SUBTYPES = {
  NEW_FOLLOWERS: 2,
  NEW_COMMENTS: 9,
  MENTIONS: 10,
  LIKES: 11
} as const;

// Mapping from UI elements to API categories and subtypes
export const NOTIFICATION_MAPPING = {
  'Likes': {
    category_id: NOTIFICATION_CATEGORIES.POSTS,
    subtype_id: NOTIFICATION_SUBTYPES.LIKES
  },
  'New comments': {
    category_id: NOTIFICATION_CATEGORIES.POSTS,
    subtype_id: NOTIFICATION_SUBTYPES.NEW_COMMENTS
  },
  'Replies on my comments': {
    category_id: NOTIFICATION_CATEGORIES.POSTS,
    subtype_id: NOTIFICATION_SUBTYPES.NEW_COMMENTS
  },
  'Somebody mentioned me': {
    category_id: NOTIFICATION_CATEGORIES.POSTS,
    subtype_id: NOTIFICATION_SUBTYPES.MENTIONS
  },
  'Reactions to my posts': {
    category_id: NOTIFICATION_CATEGORIES.POSTS,
    subtype_id: NOTIFICATION_SUBTYPES.LIKES
  },
  'New subscribers': {
    category_id: NOTIFICATION_CATEGORIES.FOLLOWERS,
    subtype_id: NOTIFICATION_SUBTYPES.NEW_FOLLOWERS
  },
  'Important events': {
    category_id: NOTIFICATION_CATEGORIES.MULTIPLE,
    subtype_id: 'milestones' // Special case for milestones
  }
} as const;

export async function updateNotificationSubtypeSetting(payload: NotificationSubtypePayload) {
  console.log("Updating notification subtype setting:", payload);
  try {
    const response = await client.post(`${UserConfig.updateNotificationSubtypeSettings}`, payload);
    return response.data;
  } catch (error) {
    console.error("Error updating notification subtype setting:", error);
    throw error;
  }
}

// Helper function to update notification setting for a specific UI element
export async function updateNotificationForElement(
  user_id: string,
  elementTitle: string,
  enabled: boolean
) {
  const mapping = NOTIFICATION_MAPPING[elementTitle as keyof typeof NOTIFICATION_MAPPING];
  
  if (!mapping) {
    throw new Error(`No mapping found for notification element: ${elementTitle}`);
  }

  // Handle special case for important events (milestones)
  if (mapping.category_id === NOTIFICATION_CATEGORIES.MULTIPLE) {
    // For important events, we might need a different API call
    // This would need to be implemented based on your backend requirements
    console.log("Important events (milestones) - special handling needed");
    return;
  }

  const payload: NotificationSubtypePayload = {
    category_id: mapping.category_id as number,
    subtype_id: mapping.subtype_id as number,
    enabled
  };

  return await updateNotificationSubtypeSetting(payload);
}
