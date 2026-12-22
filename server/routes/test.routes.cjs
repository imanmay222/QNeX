const express = require('express');
const router = express.Router();
const controller = require('../controllers/test.controller.cjs');

// Register test creation, lookup, review, and account update endpoints.
router.post('/createTest', controller.createTest);
router.get('/findtest/:test_id', controller.findTest);
router.post('/reviewTest', controller.reviewTest);
router.get('/reviewTest/:username', controller.reviews);
router.get('/reviewTest/:username/:test_id', controller.reviews);
router.post('/updateReviewUser', controller.updateReviewUser);

module.exports = router;
