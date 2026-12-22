const axios = require('axios');
const testService = require('./test.service.cjs');

// Generate structured test content with Cohere and save it through test service.
async function generate(inputObject, formatObject) {
    const prompt = `
You are an expert in creating structured JSON.
Given the following input object:
${JSON.stringify(inputObject, null, 2)}

Generate a JSON response in this format:
${JSON.stringify(formatObject, null, 2)}

Make sure to keep "description", "duration", and "test_id" same as input. 
Also note that , give the "ans" field like:  "ans":A (in caps lock).
 Do not include explanations. Just give valid JSON.
  `;

    const response = await axios.post(
        'https://api.cohere.ai/v1/chat',
        {
            message: prompt,
            model: 'command-r-plus',
            temperature: 0.3
        },
        {
            headers: {
                Authorization: `Bearer ${process.env.API_KEY}`,
                'Content-Type': 'application/json'
            }
        }
    );

    const rawText = response.data.text;
    let jsonResponse;

    // Parse raw JSON first, then try the same fenced-response cleanup.
    try {
        jsonResponse = JSON.parse(rawText);
    } catch (err) {
        const cleaned = rawText.replace(/```json|```/g, '').trim();
        jsonResponse = JSON.parse(cleaned);
    }

    console.log(jsonResponse);
    return testService.createTest(jsonResponse);
}

module.exports = { generate };
