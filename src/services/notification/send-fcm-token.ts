import client from 'lib/utils/client';
import NotificationConfig from 'services/notification/config';


export async function sendFcmToken(token: string) {
  await client.post(NotificationConfig.registerToken, { token });
}
