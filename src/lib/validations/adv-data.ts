import { z } from 'zod';
import { mediaFileSchema } from './media-file';
import { locationDataResponseSchema } from './location-data-response';
import { postFileDataSchema } from './post-file-data';

export const advSchema = z.object({
  name: z.string().min(3),
  userLocation: z.string().min(3),
  descr: z.string().min(10),
  hastags: z.array(z.string().min(1)).nonempty(),
  media: z.array(mediaFileSchema).nonempty(),
  totalCost: z.number().min(1),
  targetAction: z.enum(['Reach', 'Engagement', 'Go to profile']),
  repeatForUser: z.enum(['Once', 'Twice a week', 'Three times a week']),
  gender: z.enum(['Male', 'Female']),
  location: locationDataResponseSchema.nullable(),
  minAge: z.number(),
  maxAge: z.number(),
  interests: z.array(z.string().min(1)).nonempty(),
  placeToPublish: z.enum(['Feed', 'Post', 'Story']),
  uniqueUsers: z.number().min(1),
  file: z.array(postFileDataSchema).nonempty()
});
