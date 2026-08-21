import axios from "axios";
import * as cheerio from "cheerio";
import Url from "../models/Url.js";

const crawlWebsite = async (startUrl, maxDepth = 2, concurrency = 10) => 
  { 
    const MAX_PAGES = 100;
    const startHostname = new URL(startUrl).hostname;
  const visited = new Set([startUrl]);
  const results = [];

  const queue = [{ url: startUrl, depth: 1, parentUrl: null }];

  while (queue.length > 0 && results.length < MAX_PAGES) {
    const batch = queue.splice(0, concurrency);

    await Promise.all(
      batch.map(async ({ url, depth, parentUrl }) => {
        //if (visited.has(url) || depth > maxDepth) return;
        if(depth>maxDepth) return;

       // visited.add(url);

        try {
          const response = await axios.get(url, {
            timeout: 10000,
          });

          const $ = cheerio.load(response.data);

         $("a[href]").each((_, element) => {
  const href = $(element).attr("href");

  if (!href) return;

  try {
    const nextUrl = new URL(href, url);

    if (nextUrl.hostname !== startHostname) return;

    if (
      nextUrl.protocol !== "http:" &&
      nextUrl.protocol !== "https:"
    ) {
      return;
    }

    const normalizedUrl = nextUrl.href.split("#")[0];

    if (visited.size >= MAX_PAGES) return;
    if (visited.has(normalizedUrl)) return;

    visited.add(normalizedUrl);

    queue.push({
      url: normalizedUrl,
      depth: depth + 1,
      parentUrl: url,
    });
  } catch {}
});

          results.push({
            url,
            parentUrl,
          });
        } catch (error) {
          console.log(`Failed to crawl ${url}: ${error.message}`);
        }
      })
    );
  }

  if (results.length > 0) {
    await Url.insertMany(results, { ordered: false }).catch(() => {});
  }

  return results;
};

export default crawlWebsite;