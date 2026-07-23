import express from "express";
import { crawlWebsite } from "../controllers/crawlController.js";

const router = express.Router();

router.post("/crawl", crawlWebsite);

export default router;