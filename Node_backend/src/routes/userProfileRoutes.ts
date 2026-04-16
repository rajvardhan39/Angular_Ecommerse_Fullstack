import { Router } from 'express';
import { getUserProfile, updateUserProfile } from '../controllers/userProfileController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/profile', authMiddleware, getUserProfile);
router.put('/profile', authMiddleware, updateUserProfile);

export default router;