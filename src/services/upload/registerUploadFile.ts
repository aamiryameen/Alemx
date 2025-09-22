import client from "lib/utils/client";
import { uploadConfig } from "./config";
import { UploadRegisterRequest, UploadRegisterResponse } from "types/services/uploadFile";


export async function registerUploadFile(PresignedUrlRequest: UploadRegisterRequest):Promise <UploadRegisterResponse>{
  const res = await client.post(`${uploadConfig.uploadRegisterFile}`, PresignedUrlRequest, {
    headers: {
        'Content-Type': 'application/json'
    }
  });
  return res.data as UploadRegisterResponse;
}