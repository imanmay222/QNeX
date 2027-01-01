const chatbot = require('../services/chatbot.service.cjs');

const controller = async (req, res) => {
    try {
        const { test_id, username, prompt, q_no } = req.body;
        if (!test_id?.trim() || !username?.trim() || !prompt?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'test_id, username, and prompt are required fields'
            });
        }

        const result = await chatbot(test_id.trim(), username.trim(), prompt.trim(), q_no);
        return res.status(200).json({
            success: true,
            message: 'chatbot response',
            data: result
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = controller;
