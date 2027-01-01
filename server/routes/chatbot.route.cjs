const express = require('express');
const controller = require('../controllers/chatbot.controller.cjs');

const router = express.Router();
router.post('/api/chatbot', controller);

module.exports = router;
