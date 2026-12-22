const express = require('express');
const router = express.Router();
const controller = require('../controllers/ai.controller.cjs');

// Route AI test generation requests to the AI controller.
router.post('/api/ai', controller);

module.exports = router;
