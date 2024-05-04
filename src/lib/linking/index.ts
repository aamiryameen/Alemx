import { BASE_APP_URL_SCHEME } from '@env';
import type { LinkingOptions } from '@react-navigation/native';
import type { RootStackParamList } from 'types/navigation';


export const APP_LINKS = {
  profile: 'user/',
} as const;

const APP_LINKING_CONFIG: LinkingOptions<RootStackParamList>['config'] = {
  screens: {
    PublicProfile: {
      path: `${APP_LINKS.profile}:id`,
    },
  },
};

export const APP_LINKING: LinkingOptions<RootStackParamList> = {
  prefixes: [
    BASE_APP_URL_SCHEME,
  ],
  config: APP_LINKING_CONFIG,
};
