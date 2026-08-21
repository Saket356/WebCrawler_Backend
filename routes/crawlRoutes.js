import express from "express";
import { crawlWebsiteController } from "../controllers/crawlController.js";

const router = express.Router();

router.post("/crawl", crawlWebsiteController);
export default router;