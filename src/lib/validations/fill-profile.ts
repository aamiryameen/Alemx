import { z } from 'zod';
import type { Asset } from 'react-native-image-picker';


export const fillProfileSchema = z.object({
  nickname: z
    .string()
    .min(2),
  username: z
    .string()
    .min(2),
  gender: z
    .enum(['male', 'female']),
  birthdate: z
    .date(),
  profile_photo: z
    .custom<Asset>()
    .optional(),
});
