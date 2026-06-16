import express from 'express';
import { login, register, verifyEmail, forgotPassword, resetPassword, logout } from '../controllers/auth.controller.js';

const router = express.Router();


router.post('/register', register);
router.post('/verify-email', verifyEmail);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', logout);



export default router;

