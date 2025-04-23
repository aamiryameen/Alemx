import { z } from 'zod';

export const changePasswordSchema = z.object({
  current_password: z.string().min(5, 'At least 5 characters is required'),
  new_password: z.string().min(5, 'At least 5 characters is required'),
  password_confirm: z.string().min(5, 'At least 5 characters is required')
});
