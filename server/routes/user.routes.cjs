const express = require('express');
const router = express.Router();
const controller = require('../controllers/user.controller.cjs');

// Register profile, account removal, and dashboard data endpoints.
router.post('/userData', controller.userData);
router.post('/deleteUser', controller.deleteUser);
router.post('/getData', controller.getData);

module.exports = router;
