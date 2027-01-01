const axios = require('axios');


//use this test service after getting it from the FastAPI server.
const testService = require('./test.service.cjs');

// Generate structured test content via FastAPI and save it through test service.
async function generate(inputObject, formatObject) {
    const baseUrl = (process.env.AI_SERVER_URL || 'http://localhost:8000').trim().replace(/\/+$/, '');
    let response = await axios.post(`${baseUrl}/rag_server/generate-quiz-from-prompt`, {
        input: inputObject,
        format: formatObject
    }, { withCredentials: true });
    console.log("Generated Quiz is ", response.data);

    testService.createTest(response.data.message);
    return response.data;
}

module.exports = { generate };