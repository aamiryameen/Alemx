import { getPresignedUrl } from "./getPresignedUrl";
import { registerUploadFile } from "./registerUploadFile";

type MediaFile = {
    uri: string;
    fileName: string;
    fileSize: number;
    type: string; // mime type e.g. "image/jpeg", "video/mp4", "application/pdf"
    width?: number;
    height?: number;
    duration?: number;
  };
  
  interface AdditionalData {
    price?: number;
    asset?: string;
    [key: string]: any; // for flexibility
  }
  
  const uploadMedia = async (
    media: MediaFile | any, // for flexibility
    resource: 'posts' | 'stories' | 'reels' | 'musics' | 'comments',
    is_paid: boolean,
    additionalData: AdditionalData = {}
  ) => {
    try {
      // 1. Detect file_type dynamically
      let file_type: 'images' | 'videos' | 'documents' | 'audio' = 'images';
      if (media.type.startsWith('image/')) file_type = 'images';
      else if (media.type.startsWith('video/')) file_type = 'videos';
      else if (media.type.startsWith('application/')) file_type = 'documents';
      else if (media.type.startsWith('audio/')) file_type = 'audio';
  
      // 2. Prepare file object for FormData
      const file = {
        uri: media.uri.startsWith('/') ? `file://${media.uri}` : media.uri,
        type: media.type,
        name: media.fileName,
      };
  
      // 3. Request presigned URL
      const presigned = await getPresignedUrl({
        resource,
        file_type,
        mime_type: file.type,
        file_size: media.fileSize,
        filename: file.name,
        is_paid,
      });
  
      const { upload_url, fields, key } = presigned.data;
  
      // 4. Build FormData
      const formData = new FormData();
      Object.keys(fields).forEach(k => {
        //@ts-ignore
        formData.append(k, fields[k]);
      });
      formData.append('file', file); // append actual file last
  
      // 5. Upload raw file to S3
      const res = await fetch(upload_url, {
        method: 'POST',
        body: formData,
      });
  
      if (!res.ok) {
        const text = await res.text();
        console.error('S3 Upload Failed', text);
        return;
      }
  
      // 6. Register file with backend
      const registerResponse = await registerUploadFile({
        file_url: key,
        resource,
        is_paid,
        filters: {},
        payment_data: additionalData, // ← pass price, asset, etc.
        processing_metadata: {
          originalSize: media.fileSize,
          processedSize: media.fileSize, // replace if compression applied
          processingTime: 0, // measure actual processing time if needed
        } as any, // Extended metadata for compression info
        original_filename: media.fileName,
        processing_type: file_type === 'images' ? 'compressed' : 'none',
      });
  
      console.log('✅ Upload + Register Success:', registerResponse.data);
      return registerResponse.data;
  
    } catch (err) {
      console.error('Upload failed:', err);
    }
  };
  

  export default uploadMedia;