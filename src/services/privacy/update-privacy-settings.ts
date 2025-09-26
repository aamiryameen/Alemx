import client from 'lib/utils/client';
import { UserConfig } from 'services/user/config';
import { User } from 'types/base/User';

export interface PrivacySettingsData {
  // Profile settings (mapped from User type)
  private_profile?: boolean;
  show_my_stars?: boolean;
  show_when_i_type?: boolean;
  show_balance?: boolean;
  show_last_mounth_profit?: boolean;
  show_total_earned?: boolean;
  show_online?: boolean;
  show_no_one_sees_when_you_were_last_online?: boolean;
  
  // Additional settings that might be in separate endpoints
  profile_visibility?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  online_status?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  last_seen?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  stars_visibility?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  followers_visibility?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  selected_friends?: number[];
  
  // Earnings settings
  balance_visibility?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  last_month_profit?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  total_earnings?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  donations?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  
  // Communication settings
  paid_messages?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  free_messages?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  paid_audio_calls?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  free_audio_calls?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  paid_video_calls?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  free_video_calls?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  
  // Posts settings
  posts_view?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  posts_comments?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  posts_repost?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  posts_share?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  
  // Stories settings
  stories_view?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  stories_reply?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  stories_repost?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  stories_share?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  
  // Reels settings
  reels_view?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  reels_comments?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
  reels_repost?: 'Everyone' | 'Followers' | 'Only me' | 'Selected friends';
}

export interface PrivacySettingsResponse {
  success: boolean;
  data: PrivacySettingsData;
  message?: string;
}

/**
 * Get current privacy settings from user profile
 * @returns Promise with current privacy settings
 */
export const getPrivacySettings = async (): Promise<PrivacySettingsResponse> => {
  try {
    const response = await client.get(UserConfig.profile);
    const userData = response.data as User;
    
    // Map User data to PrivacySettingsData
    const privacyData: PrivacySettingsData = {
      private_profile: userData.private_profile,
      show_my_stars: userData.show_my_stars,
      show_when_i_type: userData.show_when_i_type,
      show_balance: userData.show_balance,
      show_last_mounth_profit: userData.show_last_mounth_profit,
      show_total_earned: userData.show_total_earned,
      show_online: userData.show_online,
      show_no_one_sees_when_you_were_last_online: userData.show_no_one_sees_when_you_were_last_online,
    };
    
    return {
      success: true,
      data: privacyData,
    };
  } catch (error) {
    console.error('Error fetching privacy settings:', error);
    throw error;
  }
};

/**
 * Update privacy settings using existing switcher endpoints
 * @param settings - The privacy settings to update
 * @returns Promise with the updated settings
 */
export const updatePrivacySettings = async (
  settings: Partial<PrivacySettingsData>
): Promise<PrivacySettingsResponse> => {
  try {
    // Map settings to appropriate switcher endpoints
    const updates: Promise<any>[] = [];
    
    if (settings.private_profile !== undefined) {
      updates.push(client.patch(UserConfig.switcherPrivateProfile));
    }
    if (settings.show_my_stars !== undefined) {
      updates.push(client.patch(UserConfig.switcherShowMyStars));
    }
    if (settings.show_when_i_type !== undefined) {
      updates.push(client.patch(UserConfig.switcherShowWhenIType));
    }
    if (settings.show_balance !== undefined) {
      updates.push(client.patch(UserConfig.switcherBalance));
    }
    if (settings.show_last_mounth_profit !== undefined) {
      updates.push(client.patch(UserConfig.switcherLastMounthProfit));
    }
    if (settings.show_total_earned !== undefined) {
      updates.push(client.patch(UserConfig.switcherTotalEarned));
    }
    if (settings.show_online !== undefined) {
      updates.push(client.patch(UserConfig.switcherOnlineAndAllSeeWhen));
    }
    if (settings.show_no_one_sees_when_you_were_last_online !== undefined) {
      updates.push(client.patch(UserConfig.switcherOnlineAndNoOneSeeWhen));
    }
    
    // Execute all updates
    await Promise.all(updates);
    
    // Return updated settings
    return getPrivacySettings();
  } catch (error) {
    console.error('Error updating privacy settings:', error);
    throw error;
  }
};

/**
 * Utility function to map UI values to API values
 */
export const mapUIToAPIValue = (uiValue: string): string => {
  const mapping: Record<string, string> = {
    'Everyone': 'Everyone',
    'Only followers': 'Followers', 
    'Only me': 'Only me',
    'Only Selected friends': 'Selected friends',
    'Nobody': 'Nobody',
    'Selected friends': 'Selected friends'
  };
  
  return mapping[uiValue] || uiValue;
};

/**
 * Utility function to map API values to UI values
 */
export const mapAPIToUIValue = (apiValue: string): string => {
  const mapping: Record<string, string> = {
    'Everyone': 'Everyone',
    'Followers': 'Only followers',
    'Only me': 'Only me', 
    'Selected friends': 'Only Selected friends',
    'Nobody': 'Nobody'
  };
  
  return mapping[apiValue] || apiValue;
};
