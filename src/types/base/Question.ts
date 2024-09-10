import type { BaseEntity } from 'types/common/BaseEntity';

export type Question = BaseEntity & {
  id: number;
  question: string;
};
