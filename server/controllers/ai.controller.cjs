const service = require('../services/ai.service.cjs');

// Validate AI inputs, generate a test, and preserve the existing error response.
module.exports = async function (req, res) {
    const { inputObject, formatObject } = req.body;

    if (!inputObject || !formatObject) {
        return res.status(400).json({
            error: 'inputObject and formatObject are required.'
        });
    }

    try {
        res.json(await service.generate(inputObject, formatObject));
    } catch (error) {
        console.error(
            'Cohere API Error:',
            error?.response?.data || error.message
        );
        res.status(500).json({ error: 'Failed to generate JSON from Cohere' });
    }
};
