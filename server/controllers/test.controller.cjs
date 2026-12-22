const service = require('../services/test.service.cjs');

module.exports = {
    // Create a test and return the service result.
    async createTest(req, res) {
        try {
            res.json(await service.createTest(req.body));
        } catch (err) {
            res.json({ message: err.message, flag: 'error' });
        }
    },

    // Find a test by ID and return the existing not-found response when needed.
    async findTest(req, res) {
        try {
            const findId = await service.findTest(req.params.test_id);
            console.log('Backend : ');
            console.log(findId);
            if (findId.length) {
                return res.json({ find: findId });
            }
            res.json({ find: false, message: 'Test id not found ! ' });
        } catch (err) {
            res.json({ find: false, message: err.message });
        }
    },

    // Save a submitted review and preserve its server error response.
    async reviewTest(req, res) {
        try {
            res.json(await service.reviewTest(req.body));
        } catch (err) {
            res.status(500).json({ message: err.message });
        }
    },

    // Return reviews for a user, optionally for one test.
    async reviews(req, res) {
        const { username, test_id } = req.params;
        const findTests = await service.reviews(username, test_id);
        console.log(username);

        if (findTests.length) {
            console.log(findTests);
            res.json({ Tests: findTests, flag: true });
        } else {
            res.json({ Tests: 'Error ! Nothing found!!', flag: 'error' });
        }
    },

    // Update a review username and return the existing status message.
    async updateReviewUser(req, res) {
        try {
            const { preUserName, username } = req.body;
            console.log('Entered: ' + preUserName);
            const modify = await service.updateReviewUser(preUserName, username);
            console.log(modify);

            if (modify.modifiedCount === 0) {
                res.json({ message: 'Task not done', flag: 'error' });
            }
            res.json({ message: 'Task done', flag: 'success' });
        } catch (err) {
            res.json({ message: err.msg, flag: 'error' });
        }
    }
};
