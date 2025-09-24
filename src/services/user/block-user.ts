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

// Block a user
export const blockUser = async (profileId: string): Promise<BlockUserResponse> => {
  try {
    const response = await client.post(`/user/block-user/${profileId}`)
    return response.data
  } catch (error: any) {
    console.error('Error blocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to block user')
  }
}

// Unblock a user (same endpoint as block)
export const unblockUser = async (profileId: string): Promise<BlockUserResponse> => {
  try {
    const response = await client.post(`/user/block-user/${profileId}`)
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