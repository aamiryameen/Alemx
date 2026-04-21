import type { BaseEntity } from 'types/common/BaseEntity';

export type NotificationType = BaseEntity & {
  id: string;
  body: string;
  raw_body: string;
  title: string;
  url: string;
  nickname: string;
  read: false;
  profile_photo: string;
  logo?: string;
};
