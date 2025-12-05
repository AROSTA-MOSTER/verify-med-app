import { body, ValidationChain } from 'express-validator';

/**
 * Batch creation validation
 */
export const createBatchValidation: ValidationChain[] = [
    body('batchNumber')
        .trim()
        .notEmpty()
        .withMessage('Batch number is required')
        .isLength({ max: 100 })
        .withMessage('Batch number must be at most 100 characters'),
    body('productId')
        .isUUID()
        .withMessage('Valid product ID is required'),
    body('manufacturerId')
        .isUUID()
        .withMessage('Valid manufacturer ID is required'),
    body('quantity')
        .isInt({ min: 1 })
        .withMessage('Quantity must be a positive integer'),
    body('manufacturingDate')
        .isISO8601()
        .withMessage('Valid manufacturing date is required'),
    body('expiryDate')
        .isISO8601()
        .withMessage('Valid expiry date is required'),
];

/**
 * Batch status update validation
 */
export const updateStatusValidation: ValidationChain[] = [
    body('status')
        .isIn(['active', 'distributed', 'recalled', 'expired'])
        .withMessage('Invalid status'),
    body('reason')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Reason must be at most 500 characters'),
];

/**
 * Batch recall validation
 */
export const recallBatchValidation: ValidationChain[] = [
    body('reason')
        .trim()
        .notEmpty()
        .withMessage('Recall reason is required')
        .isLength({ max: 1000 })
        .withMessage('Reason must be at most 1000 characters'),
    body('severity')
        .isIn(['low', 'medium', 'high', 'critical'])
        .withMessage('Invalid severity level'),
    body('issuedBy')
        .isUUID()
        .withMessage('Valid issuer ID is required'),
];
