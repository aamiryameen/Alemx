import { z } from 'zod';
import type { Asset } from 'react-native-image-picker';


export enum Gender {
  'Male',
  'Female',
  'Prefer not to say'
};

export const fillProfileSchema = z.object({
  image: z
    .custom<Asset>(),
  nickname: z
    .string()
    .min(2),
  name: z
    .string()
    .min(2),
  gender: z
    .union([
      z.literal(''),
      z.nativeEnum(Gender)
    ]).default(''),
  dateOfBirth: z
    .date(),
});
