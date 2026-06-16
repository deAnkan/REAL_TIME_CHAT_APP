import mongoose from 'mongoose';

export async function connectDB() {
    try {
        await mongoose.connect(String(process.env.MONGO_URI));
        console.log('Database connected successfully');
    } catch (error) {
        console.error('Database connection error:', error);
        process.exit(1);
    }
};