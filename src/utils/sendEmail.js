import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create a transporter object using SMTP transport

const transporter = nodemailer.createTransport({
        host : process.env.SMTP_HOST,
        port : process.env.SMTP_PORT,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD,
        },
    });

// Function to send an email
export const sendEmail = async ({to, subject, html}) => {
    

    const mailOptions = {
        from: process.env.SMTP_USER ,
        to,
        subject,
        html,
    };

    await transporter.sendMail(mailOptions);
};

export default sendEmail;

// otp generation

export const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
}


