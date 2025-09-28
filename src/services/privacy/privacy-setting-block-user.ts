import client from 'lib/utils/client'
import { retry } from 'react-native-track-player/lib/src/trackPlayer'

export interface BlockUserResponse {
  success: boolean
  message: string
  data?: any
}

export interface BlockedUser {
  id: number
  user_id: string
  nickname: string
  username?: string
  profile_photo?: string
  level?: any
}

export interface BlockedUsersResponse {
  success: boolean
  data: BlockedUser[]
}

export interface BlockUsersRequest {
  blocked_user_id: string[]
  privacy_section: string
}

// Map setting IDs to API privacy section values
export const mapSettingIdToPrivacySection = (settingId: string): string => {
  const mapping: Record<string, string> = {
    'profile_visibility': 'profile',
    'onlineStatus': 'profile_online_status',
    'lastSeen': 'profile_last_seen',
    'starsVisibility': 'profile_stars',
    'followersVisibility': 'profile_followers',
    'balanceVisibility': 'earnings_balance',
    'lastMonthProfit': 'earnings_last_month',
    'totalEarnings': 'earnings_total',
    'donations': 'donations',
    'paidMessages': 'paid_messages',
    'freeMessages': 'free_messages',
    'paidAudioCalls': 'general_messages',
    'freeAudioCalls': 'general_messages',
    'paidVideoCalls': 'general_messages',
    'freeVideoCalls': 'general_messages',
    'postsView': 'posts_view',
    'postsComments': 'posts_comment',
    'postsRepost': 'posts_repost',
    'postsShare': 'posts_share',
    'storiesView': 'stories_view',
    'storiesReply': 'stories_reply',
    'storiesRepost': 'stories_repost',
    'reelsView': 'reels_view',
    'reelsComments': 'reels_comment',
    'reelsRepost': 'reels_repost'
  };
  
  return mapping[settingId] || 'profile';
};

// Block multiple users for privacy settings
export const blockUsers = async (userIds: string[], privacySection: string): Promise<BlockUserResponse> => {
  try {
    // Map the setting ID to the correct API privacy section value
    const apiPrivacySection = mapSettingIdToPrivacySection(privacySection);
    
    // Prepare request body according to API specification
    const requestBody = {
      blocked_user_id: userIds,
      privacy_section: apiPrivacySection
    };
    
    
    const response = await client.post('/settings/privacy/blocked-users', requestBody)
    return response.data
  } catch (error: any) {
    console.error('Error blocking users:', error)
    throw new Error(error.response?.data?.message || 'Failed to block users')
  }
}




// Unblock a user for privacy settings
export const unblockUser = async (blockedUserId: string, privacySection: string): Promise<BlockUserResponse> => {
  try {
    // Map the setting ID to the correct API privacy section value
    const apiPrivacySection = mapSettingIdToPrivacySection(privacySection);
    
    const response = await client.delete(`/settings/privacy/blocked-users/${blockedUserId}/${apiPrivacySection}`)
    return response.data
  } catch (error: any) {
    console.error('Error unblocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to unblock user')
  }
}

// Get blocked users for a specific privacy section
export const getBlockedUsers = async (privacySection?: string): Promise<BlockedUsersResponse> => {
  try {
    let endpoint = '/user/block-user';
    
    // If privacy section is provided, use the privacy-specific endpoint
    // if (privacySection) {
    //   const apiPrivacySection = mapSettingIdToPrivacySection(privacySection);
    //   endpoint = `/settings/privacy/blocked-users/${apiPrivacySection}`;
    //   console.log(">>>>+++++++using-privacy-specific-endpoint", { privacySection, apiPrivacySection, endpoint });
    // } else {
    //   console.log(">>>>+++++++using-general-endpoint", endpoint);
    // }
    
    console.log(">>>>+++++++blocked-user-endpoint", endpoint);
    const response = await client.get(endpoint);
    console.log(">>>>>>++++++++=====response---blocked-users", response);
   
    return response.data;
  } catch (error: any) {
    console.error('Error fetching blocked users:', error)
    throw new Error(error.response?.data?.message || 'Failed to fetch blocked users')
  }
}
