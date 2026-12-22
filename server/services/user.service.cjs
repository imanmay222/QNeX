const User = require('../models/user.cjs');
const Question = require('../models/question.cjs');
const ReviewTest = require('../models/reviewTest.cjs');

// Keep user lookups and dashboard counts in the service layer.
module.exports = {
    // Find the profile associated with the supplied username.
    async userData(username) {
        return User.find({ username });
    },

    // Remove the user record matching the supplied username.
    async deleteUser(username) {
        return User.deleteOne({ username });
    },

    // Count available questions and tests completed by this user.
    async getData(username) {
        const QCount = await Question.countDocuments();
        const testCount = await ReviewTest.countDocuments({ username });
        return { Q: QCount, T: testCount };
    }
};
