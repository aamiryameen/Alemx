import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { updatePrivacySettings, getPrivacySettings, PrivacySettingsData } from './update-privacy-settings';
import { showErrorToast, showSuccessToast } from 'lib/utils/toast';
import { QUERY_KEYS } from 'lib/constants/query-keys';

export const PRIVACY_SETTINGS_QUERY_KEY = [QUERY_KEYS.privacySettings];

/**
 * Hook to fetch privacy settings
 */
export const usePrivacySettings = () => {
  return useQuery({
    queryKey: PRIVACY_SETTINGS_QUERY_KEY,
    queryFn: getPrivacySettings,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 2,
  });
};

/**
 * Hook to update privacy settings with optimistic updates
 */
export const useUpdatePrivacySettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePrivacySettings,
    onMutate: async (newSettings) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });

      // Snapshot the previous value
      const previousSettings = queryClient.getQueryData(PRIVACY_SETTINGS_QUERY_KEY);

      // Optimistically update to the new value
      queryClient.setQueryData(PRIVACY_SETTINGS_QUERY_KEY, (old: any) => ({
        ...old,
        data: {
          ...old?.data,
          ...newSettings,
        },
      }));

      // Return a context object with the snapshotted value
      return { previousSettings };
    },
    onError: (err, newSettings, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousSettings) {
        queryClient.setQueryData(PRIVACY_SETTINGS_QUERY_KEY, context.previousSettings);
      }
      
      const errorMessage = err?.response?.data?.message || 'Failed to update privacy settings';
      showErrorToast(errorMessage);
    },
    onSuccess: (data) => {
      showSuccessToast('Privacy settings updated successfully');
      // Invalidate and refetch to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: PRIVACY_SETTINGS_QUERY_KEY });
    },
  });
};

/**
 * Hook to update a single privacy setting
 */
export const useUpdateSinglePrivacySetting = () => {
  const updateMutation = useUpdatePrivacySettings();

  const updateSetting = (settingKey: keyof PrivacySettingsData, value: any) => {
    return updateMutation.mutate({ [settingKey]: value });
  };

  return {
    updateSetting,
    isLoading: updateMutation.isPending,
    error: updateMutation.error,
  };
};
