import { Platform } from 'react-native';
import { Video, Image } from 'react-native-compressor';
import RNFS from 'react-native-fs';

export interface CompressionResult {
  uri: string;
  size: number;
  originalSize: number;
  compressionRatio: number;
  width: number;
  height: number;
  fileName: string;
  type: string;
}

export interface CompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  videoBitrate?: number;
  videoFramerate?: number;
}

/**
 * Get file size in bytes
 */
export const getFileSize = async (uri: string): Promise<number> => {
  try {
    const stats = await RNFS.stat(uri);
    return stats.size;
  } catch (error) {
    console.error('Error getting file size:', error);
    return 0;
  }
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Extract filename from URI
 */
export const getFileNameFromUri = (uri: string): string => {
  try {
    const fileName = uri.split('/').pop() || 'compressed_file';
    return fileName;
  } catch (error) {
    console.error('Error extracting filename:', error);
    return 'compressed_file';
  }
};

/**
 * Compress image with quality optimization
 */
export const compressImage = async (
  uri: string,
  options: CompressionOptions = {}
): Promise<CompressionResult> => {
  try {
    console.log('🖼️ Starting image compression...');
    
    // Get original file size
    const originalSize = await getFileSize(uri);
    console.log(`📊 Original image size: ${formatFileSize(originalSize)}`);
    
    // Default compression options
    const {
      maxWidth = 1080,
      maxHeight = 1920,
      quality = 0.8
    } = options;
    
    // Compress the image using react-native-compressor
    const compressedImageUri = await Image.compress(uri, {
      maxWidth,
      maxHeight,
      quality,
      output: 'jpg'
    });
    
    // Get compressed file size
    const compressedSize = await getFileSize(compressedImageUri);
    const compressionRatio = originalSize > 0 ? (1 - compressedSize / originalSize) * 100 : 0;
    
    console.log(`📊 Compressed image size: ${formatFileSize(compressedSize)}`);
    console.log(`📊 Compression ratio: ${compressionRatio.toFixed(2)}%`);
    console.log(`📊 Size reduction: ${formatFileSize(originalSize - compressedSize)}`);
    
    return {
      uri: compressedImageUri,
      size: compressedSize,
      originalSize,
      compressionRatio,
      width: maxWidth,
      height: maxHeight,
      fileName: getFileNameFromUri(compressedImageUri) || 'compressed_image.jpg',
      type: 'image/jpeg'
    };
  } catch (error) {
    console.error('❌ Image compression failed:', error);
    throw new Error(`Image compression failed: ${error}`);
  }
};

/**
 * Compress video with quality optimization
 */
export const compressVideo = async (
  uri: string,
  options: CompressionOptions = {}
): Promise<CompressionResult> => {
  try {
    console.log('🎥 Starting video compression...');
    
    // Get original file size
    const originalSize = await getFileSize(uri);
    console.log(`📊 Original video size: ${formatFileSize(originalSize)}`);
    
    // Default compression options
    const {
      maxWidth = 1080,
      maxHeight = 1920,
      videoBitrate = 2000000, // 2 Mbps
      videoFramerate = 30
    } = options;
    
    // Compress the video using react-native-compressor
    const compressedVideoUri = await Video.compress(uri, {
      bitrate: videoBitrate,
      maxSize: Math.max(maxWidth, maxHeight),
      minimumBitrate: 500000, // 500 Kbps minimum
      getCancellationId: (cancellationId) => {
        console.log('Video compression cancellation ID:', cancellationId);
      }
    }, (progress) => {
      console.log(`🎥 Video compression progress: ${(progress * 100).toFixed(2)}%`);
    });
    
    // Get compressed file size
    const compressedSize = await getFileSize(compressedVideoUri);
    const compressionRatio = originalSize > 0 ? (1 - compressedSize / originalSize) * 100 : 0;
    
    console.log(`📊 Compressed video size: ${formatFileSize(compressedSize)}`);
    console.log(`📊 Compression ratio: ${compressionRatio.toFixed(2)}%`);
    console.log(`📊 Size reduction: ${formatFileSize(originalSize - compressedSize)}`);
    
    // Extract filename from URI
    const fileName = getFileNameFromUri(compressedVideoUri) || 'compressed_video.mp4';
    
    return {
      uri: compressedVideoUri,
      size: compressedSize,
      originalSize,
      compressionRatio,
      width: maxWidth,
      height: maxHeight,
      fileName,
      type: 'video/mp4'
    };
  } catch (error) {
    console.error('❌ Video compression failed:', error);
    throw new Error(`Video compression failed: ${error}`);
  }
};

/**
 * Smart compression based on file type and size
 */
export const smartCompress = async (
  uri: string,
  fileType: string,
  options: CompressionOptions = {}
): Promise<CompressionResult> => {
  try {
    console.log(`🔧 Smart compression for ${fileType}...`);
    
    const isVideo = fileType.toLowerCase().startsWith('video/');
    const isImage = fileType.toLowerCase().startsWith('image/');
    
    if (isVideo) {
      return await compressVideo(uri, options);
    } else if (isImage) {
      return await compressImage(uri, options);
    } else {
      throw new Error(`Unsupported file type: ${fileType}`);
    }
  } catch (error) {
    console.error('❌ Smart compression failed:', error);
    throw error;
  }
};

/**
 * Check if compression is needed based on file size
 */
export const shouldCompress = async (
  uri: string,
  maxSizeMB: number = 10
): Promise<{ shouldCompress: boolean; currentSizeMB: number }> => {
  try {
    const size = await getFileSize(uri);
    const sizeMB = size / (1024 * 1024);
    
    return {
      shouldCompress: sizeMB > maxSizeMB,
      currentSizeMB: sizeMB
    };
  } catch (error) {
    console.error('❌ Error checking compression need:', error);
    return { shouldCompress: true, currentSizeMB: 0 };
  }
};

/**
 * Get optimal compression settings based on file size and type
 */
export const getOptimalSettings = (
  originalSize: number,
  fileType: string
): CompressionOptions => {
  const sizeMB = originalSize / (1024 * 1024);
  
  if (fileType.toLowerCase().startsWith('video/')) {
    // Video settings based on size
    if (sizeMB > 100) {
      return {
        maxWidth: 720,
        maxHeight: 1280,
        videoBitrate: 1500000, // 1.5 Mbps
        videoFramerate: 24
      };
    } else if (sizeMB > 50) {
      return {
        maxWidth: 1080,
        maxHeight: 1920,
        videoBitrate: 2000000, // 2 Mbps
        videoFramerate: 30
      };
    } else {
      return {
        maxWidth: 1080,
        maxHeight: 1920,
        videoBitrate: 3000000, // 3 Mbps
        videoFramerate: 30
      };
    }
  } else {
    // Image settings based on size
    if (sizeMB > 20) {
      return {
        maxWidth: 720,
        maxHeight: 1280,
        quality: 0.7
      };
    } else if (sizeMB > 10) {
      return {
        maxWidth: 1080,
        maxHeight: 1920,
        quality: 0.8
      };
    } else {
      return {
        maxWidth: 1080,
        maxHeight: 1920,
        quality: 0.9
      };
    }
  }
};

