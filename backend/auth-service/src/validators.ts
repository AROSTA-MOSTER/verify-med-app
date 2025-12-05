import { body, ValidationChain } from 'express-validator';

/**
 * Registration validation
 */
export const registerValidation: ValidationChain[] = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain uppercase, lowercase, and number'),
    body('name')
        .trim()
        .isLength({ min: 2, max: 255 })
        .withMessage('Name must be between 2 and 255 characters'),
    body('role')
        .isIn(['pharmacy', 'manufacturer', 'regulator', 'admin'])
        .withMessage('Invalid role'),
    body('organizationId')
        .optional()
        .isUUID()
        .withMessage('Invalid organization ID'),
];

/**
 * Login validation
 */
export const loginValidation: ValidationChain[] = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
    body('password')
        .notEmpty()
        .withMessage('Password is required'),
];

/**
 * Refresh token validation
 */
export const refreshTokenValidation: ValidationChain[] = [
    body('refreshToken')
        .notEmpty()
        .withMessage('Refresh token is required'),
];

/**
 * Password reset request validation
 */
export const forgotPasswordValidation: ValidationChain[] = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Valid email is required'),
];

/**
 * Password reset validation
 */
export const resetPasswordValidation: ValidationChain[] = [
    body('resetToken')
        .notEmpty()
        .withMessage('Reset token is required'),
    body('newPassword')
        .isLength({ min: 8 })
        .withMessage('Password must be at least 8 characters')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .withMessage('Password must contain uppercase, lowercase, and number'),
];
