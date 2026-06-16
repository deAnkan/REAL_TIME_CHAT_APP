import message from '../models/message.model.js';
import chat from '../models/chat.model.js';

// ---------------------------------------------------------------------------------------
// Send message
// ---------------------------------------------------------------------------------------

export const sendMessage = async (req, res) => {
    const { content, chatId } = req.body;
    if (!content || !chatId) {
        return res.status(400).json({ message: 'Content and ChatId are required' });
    }
    try {
        // Check if chat exists
        const chatExists = await chat.findById(chatId);
        if (!chatExists) {
            return res.status(404).json({ message: 'Chat not found' });
        }
        // Check if user is a participant in the chat
        if (!chatExists.users.map(u => u.toString()).includes(req.user._id.toString())) {
            return res.status(403).json({ message: 'You are not a participant in this chat' });
        }
        let newMessage = {
            sender: req.user._id,
            content: content,
            chat: chatId,
        };
        let messageData = await message.create(newMessage);
        messageData = await messageData.populate('sender', 'user_name email');
        messageData = await messageData.populate('chat');
        messageData = await message.populate(messageData, {
            path: 'chat.users',
            select: 'user_name email',
        });
        await chat.findByIdAndUpdate(chatId, { latestMessage: messageData._id });
        console.log(`message sent from chat: ${req.user.user_name} to chatId: ${chatId}`);
        return res.status(200).json(messageData);
    } catch (error) {
        return res.status(500).json({ message: 'Server Error' });
    }
};

// ---------------------------------------------------------------------------------------
// Get all messages for a chat
// ---------------------------------------------------------------------------------------

export const getMessages = async (req, res) => {
    try {
        const messages = await message.find({ chat: req.params.chatId })
            .populate('sender', 'user_name email profile_pic')
            .populate('chat');

            console.log(`all messages for chat: ${req.params.chatId} fetched`);

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};