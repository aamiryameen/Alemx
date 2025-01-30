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
    .union([z.literal('male'), z.literal('female'), z.null()])
    .optional(),
  birthdate: z
    .union([z.date(), z.null()])
    .optional(),
  profile_photo: z
    .custom<Asset>()
    .optional(),
});
