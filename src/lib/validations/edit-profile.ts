import { z } from 'zod';
import { fillProfileSchema } from 'lib/validations/fill-profile';


export const editProfileSchema = z.object({
  email: z
    .string(),
}).merge(fillProfileSchema);
