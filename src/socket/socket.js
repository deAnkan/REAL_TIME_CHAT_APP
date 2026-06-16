export const socketHandler = (io) => {
    io.on('connection', (socket) => {
        console.log('User connected:', socket.id);

        socket.on('join_chat', (chatId) => {
            socket.join(chatId);
            console.log(`User ${socket.id} joined chat ${chatId}`);
        });

        socket.on('send_message', (messageData) => {
            const { chatId, content, sender } = messageData;
            const newMessage = {
                sender,
                content,
                chat: chatId,
            };
            
            // Broadcast the message to other users in the chat room
            socket.to(chatId).emit('receive_message', newMessage);
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
};