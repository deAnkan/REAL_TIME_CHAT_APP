import app from './app.js';
import "dotenv/config";
import { connectDB } from './config/dbConfig.js';
import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { Server } from 'socket.io';
import { socketHandler } from './src/socket/socket.js';

import authRoutes from './src/routes/auth.route.js';
import chatRoutes from './src/routes/chat.route.js';
import messageRoutes from './src/routes/message.route.js';

dotenv.config();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/messages', messageRoutes);

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});

socketHandler(io);

connectDB().then(() => {
    app.listen(process.env.PORT || 4000, () => {
        console.log(`Server running on port ${process.env.PORT || 4000}`);
    });
});