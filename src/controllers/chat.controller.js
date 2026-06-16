import Chat from '../models/chat.model.js';

// ---------------------------------------------------------------------------------------
// Access or create one-on-one chat
// ---------------------------------------------------------------------------------------

export const accessChat = async (req, res) => {
    const { userId } = req.body;
    
    let createdChat = await Chat.findOne({
        isGroupChat: false,
        $and: [
            { users: { $elemMatch: { $eq: req.user._id } } },
            { users: { $elemMatch: { $eq: userId } } },
        ],
    }).populate('users', '-password').populate('latestMessage');

    if (!createdChat) {
        createdChat = await Chat.create({
            users: [req.user._id, userId],
        });
    }

    console.log(`one-on-one chat accessed/created between ${req.user.user_name} and userId: ${userId}`);
        return res.status(200).json(createdChat);
};

// --------------------------------------------------------------------------------------
// Fetch all chats for a user
// --------------------------------------------------------------------------------------

export const fetchChats = async (req, res) => {
    try {
        let fetchChats = await Chat.find({
            users: { $elemMatch: { $eq: req.user._id } },
        })
        .populate('users', '-password')
        .populate('groupAdmin', '-password')
        .populate('latestMessage')
        .sort({ updatedAt: -1 });
        console.log(`all chats for user: ${req.user.user_name} fetched`);
        return res.status(200).json(fetchChats);
    } catch (error) {
        return res.status(500).json({ message: 'Server Error' });
    }
};