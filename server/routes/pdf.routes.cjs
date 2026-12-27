const express=require("express");
const router=express.Router();
const { uploadPDF } = require("../controllers/pdf.controller.cjs");
const upload=require("../middleware/uploadMiddleware.cjs");

router.post("/pdf/upload", upload.single("file"), uploadPDF);


module.exports=router;