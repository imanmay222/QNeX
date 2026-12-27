const express=require("express");
const router=express.Router();
const { uploadPDF } = require("../controllers/pdf.controller.cjs");
const upload=require("../middleware/uploadMiddleware.js");

router.post("/upload", upload.single("file"), uploadPDF);


module.exports=router;