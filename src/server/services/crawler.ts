import puppeteer from "puppeteer";

export interface CrawlResult {
  title: string;
  description: string;
  favicon: string;
  fullContent: string;
}

export async function crawlBookmark(url: string): Promise<CrawlResult> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();

    // Set user agent to avoid being blocked
    await page.setUserAgent(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
    );

    await page.goto(url, {
      waitUntil: "networkidle0",
      timeout: 30000,
    });

    // Extract metadata
    const result = await page.evaluate(() => {
      // Get title
      const title =
        document
          .querySelector('meta[property="og:title"]')
          ?.getAttribute("content") ||
        document
          .querySelector('meta[name="twitter:title"]')
          ?.getAttribute("content") ||
        document.title ||
        "";

      // Get description
      const description =
        document
          .querySelector('meta[property="og:description"]')
          ?.getAttribute("content") ||
        document
          .querySelector('meta[name="description"]')
          ?.getAttribute("content") ||
        document
          .querySelector('meta[name="twitter:description"]')
          ?.getAttribute("content") ||
        "";

      // Get favicon
      const favicon =
        document.querySelector('link[rel="icon"]')?.getAttribute("href") ||
        document
          .querySelector('link[rel="shortcut icon"]')
          ?.getAttribute("href") ||
        "/favicon.ico";

      // Get main content (try to find main content area)
      const contentSelectors = [
        "article",
        "main",
        '[role="main"]',
        ".content",
        "#content",
        ".post",
        ".article",
      ];

      let fullContent = "";
      for (const selector of contentSelectors) {
        const element = document.querySelector(selector);
        if (element) {
          fullContent = element.textContent || "";
          break;
        }
      }

      // Fallback to body if no content found
      if (!fullContent) {
        fullContent = document.body.textContent || "";
      }

      // Clean up content
      fullContent = fullContent.replace(/\s+/g, " ").trim().substring(0, 50000); // Limit content size

      return {
        title,
        description,
        favicon,
        fullContent,
      };
    });

    // Make favicon URL absolute if it's relative
    if (result.favicon && !result.favicon.startsWith("http")) {
      const urlObj = new URL(url);
      if (result.favicon.startsWith("//")) {
        result.favicon = urlObj.protocol + result.favicon;
      } else if (result.favicon.startsWith("/")) {
        result.favicon = urlObj.origin + result.favicon;
      } else {
        result.favicon = urlObj.origin + "/" + result.favicon;
      }
    }

    return result;
  } finally {
    await browser.close();
  }
}
