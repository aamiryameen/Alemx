import { z } from 'zod';
import type { Asset } from 'react-native-image-picker';

export const fillProfileSchema = z.object({
  nickname: z
    .string()
    .min(1, { message: '' })
    .max(25, { message: 'Must be less than 25 characters' }), // ✅ added max length check
  firstname: z
    .string()
    .min(1, { message: '' })
    .max(25, { message: 'Must be less than 25 characters' }), // ✅ added max length check
  lastname: z
    .string()
    .min(1, { message: '' })
    .max(25, { message: 'Must be less than 25 characters' }), // ✅ added max length check
  gender: z
    .union([z.literal('male'), z.literal('female'), z.null()])
    .optional(),
  birthdate: z.union([z.date(), z.null()]).optional(),
  profile_photo: z.custom<Asset>().optional()
});
