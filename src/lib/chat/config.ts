import { MF_LICENSE_KEY } from '@env';

const CHAT_CONFIG = {
  internetErrorMessage: 'Please check your Internet connection',
  chatMessagesSizePerPage: 20,
  recentChatsPerPage: 20,
  typingStatusGoneWaitTime: 3000,
  API_URL: 'https://alemxlimited-api.mirrorfly.com/api/v1',
  licenseKey: MF_LICENSE_KEY,
 } as const;

export default CHAT_CONFIG;
 