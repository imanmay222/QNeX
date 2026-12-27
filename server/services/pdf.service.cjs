import axios from "axios";
import FormData from "form-data";

const processPDF = async (file, prompt) => {
    const formData = new FormData();
    formData.append("file", file.buffer, {
        filename: file.originalname,
        contentType: file.mimetype
    });

    formData.append("prompt", prompt);

    const response = await axios.post(
        `${process.env.AI_SERVER_URL}/api/pdf/process`, /// need to change this to the correct endpoint
        formData,
        {
            headers: formData.getHeaders(),
            timeout: 60000,
            maxBodyLength: Infinity
        }
    );

    return response.data;
};

module.exports = { processPDF };