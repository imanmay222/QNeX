const authService = require('../services/auth.service.cjs');

module.exports = {
    // Save a new user and retain the signup error response.
    async saveUser(req, res) {
        try {
            res.json(await authService.saveUser(req.body));
        } catch (err) {
            console.log(err);
            res.status(500).json({
                message: 'Error in pushing the data. ',
                flag: 'error'
            });
        }
    },

    // Compare login credentials and return the existing login result.
    async loginUser(req, res) {
        try {
            res.json(await authService.loginUser(req.body));
        } catch (err) {
            res.json({ message: err.message, flag: 0 });
        }
    },

    // Check the login flag supplied by the client.
    async authenticate(req, res) {
        try {
            res.json(await authService.authenticate(req.body.login));
        } catch (err) {
            res.json({ data: err.message, flag: 'false' });
        }
    }
};
