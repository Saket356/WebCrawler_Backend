import crawlWebsite from "../services/crawlerService.js";

export const crawlWebsiteController = async (req, res) => {
  try {
    const { url, depth, concurrency } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        message: "URL is required",
      });
    }
    try {
      const parsedUrl = new URL(url);

      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        throw new Error();
      }
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid URL",
      });
    }
    const crawlDepth = Math.min(Math.max(Number(depth) || 2, 1), 5);

    const crawlConcurrency = Math.min(
      Math.max(Number(concurrency) || 10, 1),
      20
    );

    const results = await crawlWebsite(
      url,
      crawlDepth,
      crawlConcurrency
    );

    res.status(200).json({
      success: true,
      message: "Website crawled successfully",
      totalLinks: results.length,
      results,
    });
  } catch (error) {
    console.error("Crawl error:", error.message);

    res.status(500).json({
      success: false,
      message: "Crawling failed",
      error: error.message,
    });
  }
};