import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
// import {  unblockUser, getBlockedUsers, blockUsers, blockUser, unBlockUser, type BlockedUser } from './block-user'
import { QUERY_KEYS } from 'lib/constants/query-keys'
import { blockUsers, getBlockedUsers, unblockUser } from './privacy-setting-block-user'

// Hook to get blocked users
export const useBlockedUsers = (privacySection?: string) => {
  return useQuery({
    queryKey: [QUERY_KEYS.blockedUsers, privacySection],
    queryFn: () => getBlockedUsers(privacySection),
    retry: 2,
    retryDelay: 1000,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    enabled: !!privacySection // Only fetch when privacy section is provided
  })
}





// Hook to block multiple users for privacy settings
export const useBlockUsers = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ userIds, privacySection }: { userIds: string[], privacySection: string }) => 
      blockUsers(userIds, privacySection),
    onSuccess: (data, variables) => {
      // Invalidate blocked users list for this specific privacy section
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.blockedUsers, variables.privacySection] })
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
    mutationFn: ({ blockedUserId, privacySection }: { blockedUserId: string, privacySection: string }) => 
      unblockUser(blockedUserId, privacySection),
    onSuccess: (data, variables) => {
      // Invalidate blocked users list for this specific privacy section
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.blockedUsers, variables.privacySection] })
      // Invalidate all blocked users queries to ensure UI updates
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.blockedUsers] })
      // Invalidate search users to update their status
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.searchUsers] })
      // Force refetch of blocked users for immediate UI update
      queryClient.refetchQueries({ queryKey: [QUERY_KEYS.blockedUsers] })
    },
    onError: (error) => {
      console.error('Failed to unblock user:', error)
    }
  })
}
