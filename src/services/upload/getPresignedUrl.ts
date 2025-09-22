import { PresignedUrlRequest, PresignedUrlResponse } from 'types/services/uploadFile';
import client from 'lib/utils/client';
import { uploadConfig } from './config';

export async function getPresignedUrl(PresignedUrlRequest: PresignedUrlRequest):Promise <PresignedUrlResponse>{
  const res = await client.post(`${uploadConfig.uploadPresignedUrl}`, PresignedUrlRequest, {
    headers: {
        'Content-Type': 'application/json'
    }
  });
  return res.data as PresignedUrlResponse;
}
