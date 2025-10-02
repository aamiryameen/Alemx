import { useMutation, useQueryClient } from '@tanstack/react-query'
import {   blockUser, unBlockUser,  } from './block-user'
import { QUERY_KEYS } from 'lib/constants/query-keys'



// Hook to block a user (for profile screen)
export const useAddToBlackListUser = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (profileId: string[]) => blockUser(profileId),
    onSuccess: () => {
      // Invalidate user profile data
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.profileById] })
      // Invalidate search users to update their status
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.searchUsers] })
    },
    onError: (error) => {
      console.error('Failed to block user:', error)
    }
  })
}

// Hook to unblock a user (for profile screen)
export const useRemoveFromBlackListUser = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (profileId: number) => unBlockUser(profileId),
    onSuccess: () => {
      // Invalidate user profile data
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.profileById] })
      // Invalidate search users to update their status
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.searchUsers] })
    },
    onError: (error) => {
      console.error('Failed to unblock user:', error)
    }
  })
}




