import client from 'lib/utils/client'
import { UserConfig } from './config'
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

// Block a single user (for profile screen)
export const blockUser = async (profileId: string[]): Promise<BlockUserResponse> => {
  try {
    const response = await client.post(`${UserConfig.blockUsers}${profileId}`)
    return response.data
  } catch (error: any) {
    console.error('Error blocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to block user')
  }
}

// Unblock a single user (for profile screen)
export const unBlockUser = async (profileId: number): Promise<BlockUserResponse> => {
  try {
    const response = await client.delete(`${UserConfig.blockUsers}${profileId}`);
    return response.data
  } catch (error: any) {
    console.error('Error unblocking user:', error)
    throw new Error(error.response?.data?.message || 'Failed to unblock user')
  }
}
