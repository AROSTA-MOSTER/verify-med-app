import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Pool } from 'pg';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
});

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const REFRESH_TOKEN_EXPIRES_IN = process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';

interface User {
    id: string;
    email: string;
    password_hash: string;
    name: string;
    role: 'pharmacy' | 'manufacturer' | 'regulator' | 'admin';
    organization_id?: string;
    is_active: boolean;
}

interface TokenPayload {
    userId: string;
    email: string;
    role: string;
    organizationId?: string;
}

export class AuthService {
    /**
     * Register a new user
     */
    async register(
        email: string,
        password: string,
        name: string,
        role: User['role'],
        organizationId?: string
    ): Promise<{ user: Omit<User, 'password_hash'>; token: string; refreshToken: string }> {
        // Check if user already exists
        const existingUser = await pool.query(
            'SELECT id FROM users WHERE email = $1',
            [email]
        );

        if (existingUser.rows.length > 0) {
            throw new Error('User with this email already exists');
        }

        // Hash password
        const saltRounds = 10;
        const passwordHash = await bcrypt.hash(password, saltRounds);

        // Insert user
        const result = await pool.query(
            `INSERT INTO users (email, password_hash, name, role, organization_id, is_active)
             VALUES ($1, $2, $3, $4, $5, true)
             RETURNING id, email, name, role, organization_id, created_at, is_active`,
            [email, passwordHash, name, role, organizationId]
        );

        const user = result.rows[0];

        // Generate tokens
        const token = this.generateToken(user);
        const refreshToken = this.generateRefreshToken(user);

        return {
            user,
            token,
            refreshToken,
        };
    }

    /**
     * Login user
     */
    async login(
        email: string,
        password: string
    ): Promise<{ user: Omit<User, 'password_hash'>; token: string; refreshToken: string }> {
        // Find user
        const result = await pool.query(
            `SELECT id, email, password_hash, name, role, organization_id, is_active
             FROM users WHERE email = $1`,
            [email]
        );

        if (result.rows.length === 0) {
            throw new Error('Invalid credentials');
        }

        const user = result.rows[0];

        // Check if user is active
        if (!user.is_active) {
            throw new Error('Account is deactivated');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.password_hash);
        if (!isPasswordValid) {
            throw new Error('Invalid credentials');
        }

        // Update last login
        await pool.query(
            'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
            [user.id]
        );

        // Generate tokens
        const token = this.generateToken(user);
        const refreshToken = this.generateRefreshToken(user);

        // Remove password hash from response
        const { password_hash, ...userWithoutPassword } = user;

        return {
            user: userWithoutPassword,
            token,
            refreshToken,
        };
    }

    /**
     * Refresh access token
     */
    async refreshAccessToken(refreshToken: string): Promise<{ token: string; refreshToken: string }> {
        try {
            const decoded = jwt.verify(refreshToken, JWT_SECRET) as TokenPayload;

            // Fetch user to ensure they still exist and are active
            const result = await pool.query(
                'SELECT id, email, name, role, organization_id, is_active FROM users WHERE id = $1',
                [decoded.userId]
            );

            if (result.rows.length === 0 || !result.rows[0].is_active) {
                throw new Error('Invalid refresh token');
            }

            const user = result.rows[0];

            // Generate new tokens
            const newToken = this.generateToken(user);
            const newRefreshToken = this.generateRefreshToken(user);

            return {
                token: newToken,
                refreshToken: newRefreshToken,
            };
        } catch (error) {
            throw new Error('Invalid refresh token');
        }
    }

    /**
     * Verify JWT token
     */
    verifyToken(token: string): TokenPayload {
        try {
            return jwt.verify(token, JWT_SECRET) as TokenPayload;
        } catch (error) {
            throw new Error('Invalid token');
        }
    }

    /**
     * Get user by ID
     */
    async getUserById(userId: string): Promise<Omit<User, 'password_hash'> | null> {
        const result = await pool.query(
            `SELECT id, email, name, role, organization_id, created_at, updated_at, last_login, is_active
             FROM users WHERE id = $1`,
            [userId]
        );

        return result.rows[0] || null;
    }

    /**
     * Request password reset
     */
    async requestPasswordReset(email: string): Promise<{ resetToken: string }> {
        const result = await pool.query(
            'SELECT id FROM users WHERE email = $1 AND is_active = true',
            [email]
        );

        if (result.rows.length === 0) {
            // Don't reveal if email exists
            throw new Error('If the email exists, a reset link will be sent');
        }

        const user = result.rows[0];

        // Generate reset token (expires in 1 hour)
        const resetToken = jwt.sign(
            { userId: user.id, type: 'password_reset' },
            JWT_SECRET,
            { expiresIn: '1h' }
        );

        // In production, send email with reset link
        // For now, return the token
        return { resetToken };
    }

    /**
     * Reset password
     */
    async resetPassword(resetToken: string, newPassword: string): Promise<void> {
        try {
            const decoded = jwt.verify(resetToken, JWT_SECRET) as any;

            if (decoded.type !== 'password_reset') {
                throw new Error('Invalid reset token');
            }

            // Hash new password
            const saltRounds = 10;
            const passwordHash = await bcrypt.hash(newPassword, saltRounds);

            // Update password
            await pool.query(
                'UPDATE users SET password_hash = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
                [passwordHash, decoded.userId]
            );
        } catch (error) {
            throw new Error('Invalid or expired reset token');
        }
    }

    /**
     * Check if user has role
     */
    hasRole(user: TokenPayload, allowedRoles: string[]): boolean {
        return allowedRoles.includes(user.role);
    }

    /**
     * Generate access token
     */
    private generateToken(user: any): string {
        const payload: TokenPayload = {
            userId: user.id,
            email: user.email,
            role: user.role,
            organizationId: user.organization_id,
        };

        return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    }

    /**
     * Generate refresh token
     */
    private generateRefreshToken(user: any): string {
        const payload: TokenPayload = {
            userId: user.id,
            email: user.email,
            role: user.role,
            organizationId: user.organization_id,
        };

        return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRES_IN });
    }
}

export default new AuthService();
