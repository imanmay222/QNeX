const axios=require("axios");
const FormData=require("form-data");
const testService=require("./test.service.cjs");

const processPDF = async (file, prompt, test_id, no_of_Q, difficulty, duration) => {
    const formData = new FormData();
    formData.append("file", file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype
    });

    formData.append("prompt", prompt);
    formData.append("test_id", test_id);
    formData.append("no_of_Q", no_of_Q);
    formData.append("difficulty", difficulty);
    formData.append("duration", duration);

    const response = await axios.post(
        `${process.env.AI_SERVER_URL}/rag_server/parse-pdf`,
        formData,
        {
            headers: formData.getHeaders(),
            timeout: 6000000,
            maxBodyLength: Infinity
        }
    );

    if (response.data && response.data.quiz) {
        const dbResult = await testService.createTest({
            ...response.data.quiz,
            document_id: response.data.document_id || null
        });
        return {
            ...response.data,
            ...dbResult
        };
    }

    return response.data;
};

module.exports = { processPDF };