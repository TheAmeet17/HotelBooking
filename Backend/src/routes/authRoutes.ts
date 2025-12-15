import express from 'express';
import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} from '../controller/authController';
import { authenticate, requireAuth } from '../middleware/authMiddleware';

const router = express.Router();

// Public routes - NO authentication required
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);

// Protected route - authentication required
router.get('/me', authenticate, requireAuth, getCurrentUser);

export default router;