import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function generateAISummary(content: string): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    console.warn("Gemini API key not set, skipping AI summary generation");
    return "";
  }

  try {
    // Limit content to avoid token limits
    const truncatedContent = content.substring(0, 8000);

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `You are a helpful assistant that creates concise summaries of web content. Summarize the key points in 2-3 sentences.\n\nSummarize the following content:\n\n${truncatedContent}`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text() || "";
  } catch (error) {
    console.error("Error generating AI summary:", error);
    return "";
  }
}

export async function generateTags(content: string): Promise<string[]> {
  if (!process.env.GEMINI_API_KEY) {
    return [];
  }

  try {
    const truncatedContent = content.substring(0, 4000);

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const prompt = `You are a helpful assistant that extracts relevant tags from web content. Return 3-5 relevant tags as a comma-separated list.\n\nExtract relevant tags from this content:\n\n${truncatedContent}`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const tagsString = response.text() || "";
    
    return tagsString
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter((tag) => tag.length > 0);
  } catch (error) {
    console.error("Error generating tags:", error);
    return [];
  }
}
