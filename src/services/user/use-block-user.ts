import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { blockUser, unblockUser, getBlockedUsers, blockUsers, type BlockedUser } from './block-user'
import { QUERY_KEYS } from 'lib/constants/query-keys'

// Hook to get blocked users
export const useBlockedUsers = () => {
  return useQuery({
    queryKey: [QUERY_KEYS.blockedUsers],
    queryFn: getBlockedUsers,
    retry: 2,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000
  })
}

// Hook to block a user
export const useBlockUser = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: blockUser,
    onSuccess: () => {
      // Invalidate blocked users list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.blockedUsers] })
      // Invalidate search users to update their status
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.searchUsers] })
    },
    onError: (error) => {
      console.error('Failed to block user:', error)
    }
  })
}

// Hook to block multiple users for privacy settings
export const useBlockUsers = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ userIds, privacySection }: { userIds: number[], privacySection: string }) => 
      blockUsers(userIds, privacySection),
    onSuccess: () => {
      // Invalidate blocked users list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.blockedUsers] })
      // Invalidate search users to update their status
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.searchUsers] })
    },
    onError: (error) => {
      console.error('Failed to block users:', error)
    }
  })
}

// Hook to unblock a user
export const useUnblockUser = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ blockedUserId, privacySection }: { blockedUserId: number, privacySection: string }) => 
      unblockUser(blockedUserId, privacySection),
    onSuccess: () => {
      // Invalidate blocked users list
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.blockedUsers] })
      // Invalidate search users to update their status
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.searchUsers] })
    },
    onError: (error) => {
      console.error('Failed to unblock user:', error)
    }
  })
}
