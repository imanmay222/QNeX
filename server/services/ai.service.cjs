const axios = require('axios');


//use this test service after getting it from the FastAPI server.
const testService = require('./test.service.cjs');

// Generate structured test content with Cohere and save it through test service.
async function generate(inputObject, formatObject) {
    ///send the input and the format object to the FastAPI server.
    let response=await axios.post("http://localhost:8000/rag_server/generate-quiz-from-prompt", {
        input: inputObject,
        format: formatObject
    },{withCredentials:true});
    console.log("Generated Quiz is ", response.data);

    testService.createTest(response.data.message);
    return response.data;
}

module.exports = { generate };