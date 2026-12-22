const service = require('../services/user.service.cjs');

module.exports = {
    // Return profile data when a matching user exists.
    async userData(req, res) {
        try {
            const userDetails = await service.userData(req.body.username);
            if (userDetails.length) {
                res.json({ 'data_': userDetails });
            }
        } catch (err) {
            res.json({ 'message': err.message });
        }
    },

    // Delete the requested account and preserve existing status responses.
    async deleteUser(req, res) {
        try {
            const result = await service.deleteUser(req.body.username);
            console.log(result);
            if (result.modifiedCount === 0) {
                return res.status(404).json({
                    'message': 'User not found or no changes made',
                    flag: 'error'
                });
            }

            res.status(200).json({
                'message': 'User deleted successfully',
                flag: 'success'
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                'message': 'Internal server error',
                flag: 'error'
            });
        }
    },

    // Return total questions and the user's completed test count.
    async getData(req, res) {
        try {
            const data = await service.getData(req.body.username);
            console.log('Question Count is:', data.Q);
            console.log('Test Count is:', data.T);
            res.json(data);
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: 'Server error' });
        }
    }
};
