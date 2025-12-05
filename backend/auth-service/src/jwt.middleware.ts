import { Request, Response, NextFunction } from 'express';
import authService from './auth.service';

/**
 * Middleware to verify JWT token
 */
export const authenticateToken = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            res.status(401).json({ error: 'Access token required' });
            return;
        }

        const decoded = authService.verifyToken(token);
        (req as any).user = decoded;
        next();
    } catch (error) {
        res.status(403).json({ error: 'Invalid or expired token' });
    }
};

/**
 * Middleware to check user role
 */
export const requireRole = (allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const user = (req as any).user;

        if (!user) {
            res.status(401).json({ error: 'Authentication required' });
            return;
        }

        if (!authService.hasRole(user, allowedRoles)) {
            res.status(403).json({
                error: 'Insufficient permissions',
                required: allowedRoles,
                current: user.role
            });
            return;
        }

        next();
    };
};

/**
 * Middleware to check if user belongs to organization
 */
export const requireOrganization = (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user;

    if (!user) {
        res.status(401).json({ error: 'Authentication required' });
        return;
    }

    if (!user.organizationId) {
        res.status(403).json({ error: 'Organization membership required' });
        return;
    }

    next();
};
