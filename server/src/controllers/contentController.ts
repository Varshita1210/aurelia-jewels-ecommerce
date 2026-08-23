import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { contentBackendService } from '../services/contentBackendService.js';

export const getAllBlocks = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const blocks = await contentBackendService.getAllBlocks();
    res.json({ success: true, data: blocks });
  } catch (err) {
    next(err);
  }
};

export const getBlockByKey = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { key } = req.params;
    const block = await contentBackendService.getBlockByKey(key);
    res.json({ success: true, data: block });
  } catch (err) {
    next(err);
  }
};

export const upsertBlock = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const block = await contentBackendService.upsertBlock(req.body, req.user);
    res.json({
      success: true,
      message: `Content block "${block.key}" saved successfully`,
      data: block,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteBlock = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { key } = req.params;
    const result = await contentBackendService.deleteBlock(key, req.user);
    res.json({ success: true, message: result.message });
  } catch (err) {
    next(err);
  }
};

export const getPublicHomeContent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const content = await contentBackendService.getPublicHomeContent();
    res.json({ success: true, data: content });
  } catch (err) {
    next(err);
  }
};
