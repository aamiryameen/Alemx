import { z } from 'zod';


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
      z.enum(['male', 'female']),
    ]).default('male'),
  birthdate: z
    .date(),
  email: z
    .string(),
});
