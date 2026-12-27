const { processPDF } =require("../services/pdf.service.cjs");

const uploadPDF = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "PDF file is required"
            });
        }

        const { prompt, test_id, no_of_Q, difficulty, duration } = req.body;

        if (!prompt || !prompt.trim()) {
            return res.status(400).json({
                success: false,
                message: "Prompt is required"
            });
        }

        const result = await processPDF(
            req.file,
            prompt,
            test_id,
            no_of_Q,
            difficulty,
            duration
        );

        return res.status(200).json(result);

    } catch (error) {

        console.error("PDF processing failed:", error.message);

        return res.status(502).json({
            success: false,
            message: "Unable to process PDF"
        });

    }
};

module.exports = {uploadPDF};