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
  user_id: string[]
  privacy_section: string
}

// Block multiple users for privacy settings
export const blockUsers = async (userIds: string[], privacySection: string): Promise<BlockUserResponse> => {
  try {
    console.log(">>>>++++++blockUsers-called", { userIds, privacySection });
    console.log(">>>>++++++API Request Body:", {
      user_id: userIds,
      privacy_section: privacySection
    });
    const response = await client.post('/settings/privacy/blocked-users', {
      user_id: userIds,
      privacy_section: privacySection
    })
    console.log(">>>>++++++API Response:", response.data);
    return response.data
  } catch (error: any) {
    console.error('Error blocking users:', error)
    throw new Error(error.response?.data?.message || 'Failed to block users')
  }
}

// Block a single user (legacy endpoint)
export const blockUser = async (profileId: string): Promise<BlockUserResponse> => {
  try {
    console.log(">>>>++++++blockUser-called", profileId);
    const response = await client.post(`/user/block-user/${profileId}`)
    return response.data
  } catch (error: any) {
    console.error('Error blocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to block user')
  }
}

// Unblock a user for privacy settings
export const unblockUser = async (blockedUserId: string, privacySection: string): Promise<BlockUserResponse> => {
  try {
    console.log(">>>>++++++unblockUser-called", { blockedUserId, privacySection });
    console.log(">>>>++++++API Endpoint:", `/settings/privacy/blocked-users/${blockedUserId}/${privacySection}`);
    const response = await client.delete(`/settings/privacy/blocked-users/${blockedUserId}/${privacySection}`)
    console.log(">>>>++++++Unblock API Response:", response.data);
    return response.data
  } catch (error: any) {
    console.error('Error unblocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to unblock user')
  }
}

// Get blocked users
export const getBlockedUsers = async (): Promise<BlockedUsersResponse> => {
  console.log(">>>>+++++++blocked-user-called")
  try {
    const response = await client.get('/user/block-user');
    console.log(">>>>>>++++++++=====response", response);
    return response.data
  } catch (error: any) {
    console.error('Error fetching blocked users:', error)
    throw new Error(error.response?.data?.message || 'Failed to fetch blocked users')
  }
}