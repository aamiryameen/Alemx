import { z } from 'zod';

export const contactFormSchema = z.object({
  issue: z
    .string()
    .min(1, 'Please, choose an issue'),
  message: z
    .string()
    .min(3, 'At least 3 characters are required'),
});
