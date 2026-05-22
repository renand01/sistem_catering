import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.js';

export function requireRole(role: 'admin' | 'customer') {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak untuk peran ini',
      });
    }
    return next();
  };
}
