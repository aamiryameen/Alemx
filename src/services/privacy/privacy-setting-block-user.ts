import client from 'lib/utils/client'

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
    console.log(">>>>+++++++blockUserId", blockedUserId);
    console.log(">>>>+++++++privacySection", privacySection);
    console.log(">>>>+++++++apiPrivacySection", apiPrivacySection);
    
    // Use request body for DELETE request as per API documentation
    const requestBody = {
      blocked_user_id: [blockedUserId], // API expects an array
      privacy_section: apiPrivacySection
    };
    console.log(">>>>???++++", requestBody)
    
    const response = await client.delete('/settings/privacy/blocked-users', { data: requestBody })
    return response.data
  } catch (error: any) {
    console.error('Error unblocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to unblock user')
  }
}

// Get blocked users for a specific privacy section
export const getBlockedUsers = async (privacySection?: string): Promise<BlockedUsersResponse> => {
  try {
    // Use general endpoint for now without privacy section
    const endpoint = '/user/block-user';
    console.log(">>>>+++++++using-general-endpoint", endpoint);
    
    const response = await client.get(endpoint);
    console.log(">>>>>>++++++++=====response---blocked-users", response);
    
    // Handle different response structures
    if (Array.isArray(response.data)) {
      // If response.data is directly an array, wrap it in the expected structure
      return {
        success: true,
        data: response.data
      };
    } else if (response.data && response.data.data) {
      // If response.data has a nested data property
      return response.data;
    } else {
      // Fallback structure
      return {
        success: true,
        data: response.data || []
      };
    }
  } catch (error: any) {
    console.error('Error fetching blocked users:', error)
    throw new Error(error.response?.data?.message || 'Failed to fetch blocked users')
  }
}
