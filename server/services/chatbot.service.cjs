const axios = require('axios');
const Question = require('../models/question.cjs');
const ReviewTest = require('../models/reviewTest.cjs');

const chatbot = async (test_id, username, prompt, q_no) => {
    // Fetch the quiz (including document_id) and the student's attempt from MongoDB.
    const r1 = await Question.findOne({ test_id }).lean();
    const a1 = await ReviewTest.findOne({ test_id, username }).lean();

    if (!r1) {
        const err = new Error('No question context found for the test_id');
        err.statusCode = 404;
        throw err;
    }

    if (!a1) {
        const err = new Error('No attempt context found for this user and test_id');
        err.statusCode = 404;
        throw err;
    }

    const document_id = r1.document_id || null;

    // Retrieve the full questions and attempt responses.
    const entire_ques_context = r1.questions_ || [];
    const entire_attempt_context = a1.response || [];

    // Retrieve as per the question asked (q_no), or send full context when q_no is omitted.
    let selectedQuestions = entire_ques_context;
    let selectedResponses = entire_attempt_context;

    if (q_no !== undefined && q_no !== null && String(q_no).trim() !== '') {
        const targetQNo = Number(q_no);
        let idx = entire_ques_context.findIndex((q) => Number(q.questionNo) === targetQNo);
        if (idx === -1 && Number.isInteger(targetQNo) && targetQNo >= 1 && targetQNo <= entire_ques_context.length) {
            idx = targetQNo - 1;
        }

        if (idx === -1) {
            const err = new Error(`Question ${q_no} not found in test ${test_id}`);
            err.statusCode = 404;
            throw err;
        }

        selectedQuestions = [entire_ques_context[idx]];
        selectedResponses = [entire_attempt_context[idx] ?? null];
    }

    const question_context = {
        testTitle: r1.testTitle || '',
        description: r1.description || '',
        questions: selectedQuestions.map((q) => ({
            questionNo: q.questionNo,
            question: q.question,
            options: {
                option_A: q.options?.option_A || '',
                option_B: q.options?.option_B || '',
                option_C: q.options?.option_C || '',
                option_D: q.options?.option_D || ''
            },
            ans: q.ans
        }))
    };

    const attempt_context = {
        score: a1.score ?? 0,
        totalScore: entire_ques_context.length,
        attemptedOn: a1.attemptedOn || '',
        response: selectedResponses
    };

    // Send document_id, question_context, attempt_context, and prompt to the FastAPI RAG server.
    const baseUrl = (process.env.AI_SERVER_URL || 'http://localhost:8000').trim().replace(/\/+$/, '');
    const response = await axios.post(
        `${baseUrl}/rag_server/chatbot`,
        {
            test_id,
            document_id,
            question_context,
            attempt_context,
            prompt
        },
        {
            headers: { 'Content-Type': 'application/json' },
            timeout: 60000
        }
    );

    return response.data;
};

module.exports = chatbot;
