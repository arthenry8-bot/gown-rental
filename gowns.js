import upload from "../middleware/upload.js";
import express from "express";

const router = express.Router();

// Upload route
router.post("/upload", upload.single("image"), (req, res) => {
  const imageUrl = `http://localhost:3001/uploads/${req.file.filename}`;

  res.json({
    success: true,
    url: imageUrl
  });
});

export default router;
