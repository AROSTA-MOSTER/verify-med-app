import { Router, Request, Response } from 'express';
import { validationResult } from 'express-validator';
import authService from './auth.service';
import { authenticateToken } from './jwt.middleware';
import {
    registerValidation,
    loginValidation,
    refreshTokenValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
} from './validators';

const router = Router();

/**
 * POST /register - Register new user
 */
router.post('/register', registerValidation, async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const { email, password, name, role, organizationId } = req.body;

        const result = await authService.register(email, password, name, role, organizationId);

        res.status(201).json({
            message: 'User registered successfully',
            user: result.user,
            token: result.token,
            refreshToken: result.refreshToken,
        });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * POST /login - User login
 */
router.post('/login', loginValidation, async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const { email, password } = req.body;

        const result = await authService.login(email, password);

        res.json({
            message: 'Login successful',
            user: result.user,
            token: result.token,
            refreshToken: result.refreshToken,
        });
    } catch (error: any) {
        res.status(401).json({ error: error.message });
    }
});

/**
 * POST /refresh - Refresh access token
 */
router.post('/refresh', refreshTokenValidation, async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const { refreshToken } = req.body;

        const result = await authService.refreshAccessToken(refreshToken);

        res.json({
            message: 'Token refreshed successfully',
            token: result.token,
            refreshToken: result.refreshToken,
        });
    } catch (error: any) {
        res.status(401).json({ error: error.message });
    }
});

/**
 * POST /logout - User logout
 */
router.post('/logout', authenticateToken, async (req: Request, res: Response) => {
    // In a production system, you would invalidate the token here
    // For JWT, this typically involves adding the token to a blacklist
    res.json({ message: 'Logout successful' });
});

/**
 * POST /forgot-password - Request password reset
 */
router.post('/forgot-password', forgotPasswordValidation, async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const { email } = req.body;

        const result = await authService.requestPasswordReset(email);

        // In production, send email instead of returning token
        res.json({
            message: 'Password reset instructions sent to email',
            resetToken: result.resetToken, // Remove in production
        });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * POST /reset-password - Reset password
 */
router.post('/reset-password', resetPasswordValidation, async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ errors: errors.array() });
            return;
        }

        const { resetToken, newPassword } = req.body;

        await authService.resetPassword(resetToken, newPassword);

        res.json({ message: 'Password reset successful' });
    } catch (error: any) {
        res.status(400).json({ error: error.message });
    }
});

/**
 * GET /me - Get current user profile
 */
router.get('/me', authenticateToken, async (req: Request, res: Response) => {
    try {
        const user = (req as any).user;

        const userProfile = await authService.getUserById(user.userId);

        if (!userProfile) {
            res.status(404).json({ error: 'User not found' });
            return;
        }

        res.json({ user: userProfile });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
