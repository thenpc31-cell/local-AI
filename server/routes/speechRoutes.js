
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const speechController = require("../controllers/speechController");

const router = express.Router();

const uploadDir = path.join(__dirname, "../uploads");

fs.mkdirSync(uploadDir, { recursive: true });

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 25 * 1024 * 1024
  }
});

router.post(
  "/transcribe",
  upload.single("audio"),
  speechController.transcribe
);

module.exports = router;
