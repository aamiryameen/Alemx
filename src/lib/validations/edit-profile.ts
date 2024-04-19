import { z } from 'zod';

export enum Gender {
  'Male',
  'Female',
};

export const editProfileSchema = z.object({
  nickname: z
    .string()
    .min(2),
  username: z
    .string()
    .min(2),
  gender: z
    .union([
      z.literal(''),
      z.nativeEnum(Gender)
    ]).default(''),
  birthdate: z
    .date(),
});
