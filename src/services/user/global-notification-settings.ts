// services/user/global-notification-settings.ts
import client from 'lib/utils/client';

export interface GlobalNotificationSettings {
  in_app_notifications: boolean;
  push_notifications: boolean;
  email_notifications: boolean;
  sound_enabled: boolean;
  vibration_enabled: boolean;
  show_preview: boolean;
  group_notifications: boolean;
  quiet_mode_enabled: boolean;
  marketing_notifications: boolean;
}

export async function updateGlobalNotificationSettings(data: Partial<GlobalNotificationSettings>) {
  const response = await client.patch('/notification-settings/global-settings', data);
  return response.data;
}

export async function getGlobalNotificationSettings() {
  const response = await client.get('/notification-settings/global-settings');
  return response.data;
}