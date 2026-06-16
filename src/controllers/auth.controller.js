import UserModel from '../models/user.models.js';
import { generateToken } from '../utils/generateToken.js';
import { sendEmail , generateOTP } from '../utils/sendEmail.js';
import bcrypt from 'bcryptjs';
// ---------------------------------------------------------------------------------------
// Register new user
// ---------------------------------------------------------------------------------------
export const register = async (req , res) => {
    const { user_name, email , password } = req.body;

    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
    }

    const otp = generateOTP();
    
    const user = await UserModel.create({
        user_name,
        email,
        password,
        otp,
        otp_expiry: Date.now() + 10 * 60 * 1000, // OTP valid for 10 minutes
    });

    await sendEmail({
        to: email,
        subject: 'Verify your email',
        html: `<p>Your OTP for email verification is: <b>${otp}</b></p><p>This OTP is valid for 10 minutes.</p>`,
    });


    return res.status(201).json({
        _id: user._id,
        user_name: user.user_name,
        email: user.email,
    });
};


// ---------------------------------------------------------------------------------------
// Verify user's email
// ---------------------------------------------------------------------------------------
export const verifyEmail = async (req , res) => {
    const { email , otp } = req.body;

    const user = await UserModel.findOne({ email });

    if(!user) {
        return res.status(400).json({ message: 'User not found' });
    }
    if(user.isVerified) {
        return res.status(400).json({ message: 'User already verified' });
    }
    if(user.otp !== otp) {
        return res.status(400).json({ message: 'Invalid OTP' });
    }

    user.isVerified = true;
    user.otp = '';
    user.otp_expiry = null;
    await user.save();

    return res.status(200).json({ 
        message: 'Email verified successfully',
    });
};

// ---------------------------------------------------------------------------------------
// Login user
// ---------------------------------------------------------------------------------------

    export const login = async (req , res) => {
        const { email , password } = req.body;
    

    const user = await UserModel.findOne({ email });
    if(!user || !(await user.matchPassword(password))){
        return res.status(401).json({ message: 'Invalid email or password'})
    }

    if(!user.isVerified) {
        return res.status(401).json({ message: 'Please verify your email to login'})
    }

    res.json({
        _id: user._id,
        user_name: user.user_name,
        email: user.email,
        token: generateToken({ id: user._id }),
    });
};


// ---------------------------------------------------------------------------------------
// Forgot Password
// ---------------------------------------------------------------------------------------

export const forgotPassword = async (req , res) => {
    const { email } = req.body;

    const user = await UserModel.findOne({ email });

    if(!user) {
        return res.status(400).json({ message: 'User not found' });
    }

    const otp = generateOTP();

    user.reset_password_token = otp;
    user.reset_password_token_expiry = Date.now() + 10 * 60 * 1000; // OTP valid for 10 minutes
    await user.save();  

    await sendEmail({
        to: email,
        subject: 'Password Reset OTP',
        html: `<p>Your OTP for password reset is: <b>${otp}</b></p><p>This OTP is valid for 10 minutes.</p>`,
    });
    return res.status(200).json({ message: 'OTP sent to email' });
};

// ---------------------------------------------------------------------------------------
// Reset Password
// ---------------------------------------------------------------------------------------

export const resetPassword = async (req , res) => {
    const { email , otp , newPassword } = req.body; 
    const user = await UserModel.findOne({ email });

    if(!user) {
        return res.status(400).json({ message: 'User not found' });
    }
    if(user.reset_password_token !== otp) {
        return res.status(400).json({ message: 'Invalid OTP' });
    }
    user.password = newPassword;
    user.reset_password_token = '';
    user.reset_password_token_expiry = null;

    await user.save();

    await sendEmail({
        to: email,
        subject: 'Password Reset OTP',
        html: `<p>Your password has been reset successfully.</p>`,
    });

    return res.status(200).json({ message: 'Password reset successfully' });
};

// ---------------------------------------------------------------------------------------
// Logout User
// ---------------------------------------------------------------------------------------

export const logout = async (req, res) => {
    try {
        console.log("LOGOUT SUCCESS");

        return res.status(200).json({
            message: "User logged out successfully"
        });
    } catch (err) {
        console.error("LOGOUT ERROR:", err.message);
        return res.status(500).json({ message: "Something went wrong" });
    }
};