const Question = require('../models/question.cjs');
const ReviewTest = require('../models/reviewTest.cjs');
const { getDateToday } = require('../utils/helper.cjs');

function normalizeAns(value) {
    return String(value || '').replace(/^option_/i, '').trim().toUpperCase();
}

// Save a test when its identifier is not already in use.
async function createTest(test) {
    console.log(test);
    const findTest = await Question.find({ test_id: test.test_id });
    console.log(findTest);

    if (!findTest.length) {
        const test_ = new Question({
            testTitle: test.testTitle,
            description: test.description,
            duration: test.duration,
            test_id: test.test_id,
            document_id: test.document_id || null,
            createdOn: getDateToday(),
            questions_: test.questions_.map((q) => ({
                question: q.question,
                questionNo: q.questionNo,
                options: {
                    option_A: q.options.option_A,
                    option_B: q.options.option_B,
                    option_C: q.options.option_C,
                    option_D: q.options.option_D,
                },
                ans: normalizeAns(q.ans)
            }))
        });
        await test_.save();
        console.log('Test saved successfully.');
        return { message: 'Test created succesfully.', flag: 'success' };
    }

    return { message: 'Test_ID already in use', flag: 'error' };
}

// Find test records matching the requested identifier.
async function findTest(test_id) {
    return Question.find({ test_id });
}

// Score submitted answers and save the review record.
async function reviewTest({ ans, test_id, testTitle, username }) {
    let score = 0;
    const findAns = await Question.find({ test_id });

    for (let i = 0; i < ans.length; i++) {
        if (normalizeAns(ans[i]) === normalizeAns(findAns[0].questions_[i].ans)) {
            score++;
        }
    }

    if (findAns.length) {
        const addResponse = new ReviewTest({
            username,
            test_id,
            testTitle,
            response: ans,
            totalScore: ans.length,
            attemptedOn: getDateToday(),
            score
        });
        await addResponse.save();
        return { message: 'Data saved succesfully.', flag: 'success' };
    }

    return { message: 'No Question id found.', flag: 'error' };
}

// Fetch reviews by username, optionally filtering by test identifier.
async function reviews(username, test_id) {
    return test_id === undefined
        ? ReviewTest.find({ username })
        : ReviewTest.find({ username, test_id });
}

// Update the username stored on a review record.
async function updateReviewUser(preUserName, username) {
    return ReviewTest.updateOne(
        { $or: { username: preUserName } },
        { $set: { username } }
    );
}

module.exports = {
    createTest,
    findTest,
    reviewTest,
    reviews,
    updateReviewUser
};