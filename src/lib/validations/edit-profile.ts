import { z } from 'zod';
import { Gender } from 'types/enums/Gender';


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
  email: z
    .string(),
});
