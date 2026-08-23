import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { mediaBackendService } from '../services/mediaBackendService.js';
import { AppError } from '../utils/errors.js';

export const uploadMedia = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
    }

    const folder = (req.body.folder as string) || 'aurelia/products';
    const media = await mediaBackendService.uploadFile(
      {
        buffer: file.buffer,
        originalname: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
      },
      folder,
      req.user
    );

    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully to Cloudinary',
      data: media,
    });
  } catch (err) {
    next(err);
  }
};

export const getMediaList = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { search, format, folder, page, limit } = req.query;
    const result = await mediaBackendService.getMediaList({
      search: search as string,
      format: format as string,
      folder: folder as string,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
    });

    res.json({
      success: true,
      data: result.media,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getMediaById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const media = await mediaBackendService.getMediaById(id);
    res.json({ success: true, data: media });
  } catch (err) {
    next(err);
  }
};

export const deleteMedia = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await mediaBackendService.deleteMedia(id, req.user);
    res.json({ success: true, message: result.message });
  } catch (err) {
    next(err);
  }
};
