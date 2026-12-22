const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller.cjs');

// Register the existing signup, login, and session check endpoints.
router.post('/saveUser', authController.saveUser);
router.post('/loginUser', authController.loginUser);
router.post('/authenticate', authController.authenticate);

module.exports = router;
