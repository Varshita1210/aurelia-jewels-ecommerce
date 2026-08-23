import { cloudinary } from '../config/cloudinary.js';
import { ENV } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { Readable } from 'stream';

export const cloudinaryService = {
  /**
   * Upload buffer to Cloudinary
   */
  async uploadImageBuffer(
    fileBuffer: Buffer,
    filename: string,
    folder = 'aurelia/media',
    options: { width?: number; height?: number } = {}
  ): Promise<{
    publicId: string;
    url: string;
    secureUrl: string;
    format: string;
    width: number;
    height: number;
    bytes: number;
    originalFilename: string;
  }> {
    // If real Cloudinary credentials are configured, execute SDK upload
    if (ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_API_KEY && ENV.CLOUDINARY_API_SECRET) {
      return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder,
            resource_type: 'image',
            transformation: [{ quality: 'auto', fetch_format: 'auto' }],
          },
          (error, result) => {
            if (error || !result) {
              return reject(new AppError(`Cloudinary Upload Failed: ${error?.message || 'Unknown error'}`, 500));
            }
            resolve({
              publicId: result.public_id,
              url: result.url,
              secureUrl: result.secure_url,
              format: result.format || 'jpg',
              width: result.width || 800,
              height: result.height || 800,
              bytes: result.bytes || fileBuffer.length,
              originalFilename: filename,
            });
          }
        );

        const stream = new Readable();
        stream.push(fileBuffer);
        stream.push(null);
        stream.pipe(uploadStream);
      });
    }

    // Dev Fallback Mode (when credentials are placeholders or empty)
    const cleanName = filename.replace(/[^a-zA-Z0-9_-]/g, '_');
    const mockPublicId = `${folder}/${cleanName}_${Date.now()}`;
    const mockUrl = `https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=800`;

    return {
      publicId: mockPublicId,
      url: mockUrl,
      secureUrl: mockUrl,
      format: 'jpg',
      width: 1000,
      height: 1000,
      bytes: fileBuffer.length,
      originalFilename: filename,
    };
  },

  /**
   * Delete asset from Cloudinary by public ID
   */
  async deleteImage(publicId: string): Promise<boolean> {
    if (ENV.CLOUDINARY_CLOUD_NAME && ENV.CLOUDINARY_API_KEY && ENV.CLOUDINARY_API_SECRET) {
      try {
        const res = await cloudinary.uploader.destroy(publicId);
        return res.result === 'ok' || res.result === 'not found';
      } catch (err) {
        console.error('Cloudinary deletion error:', err);
        return false;
      }
    }
    return true;
  },
};
