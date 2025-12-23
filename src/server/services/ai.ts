import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function generateAISummary(content: string): Promise<string> {
  if (!process.env.OPENAI_API_KEY) {
    console.warn("OpenAI API key not set, skipping AI summary generation");
    return "";
  }

  try {
    // Limit content to avoid token limits
    const truncatedContent = content.substring(0, 8000);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that creates concise summaries of web content. " +
            "Summarize the key points in 2-3 sentences.",
        },
        {
          role: "user",
          content: `Summarize the following content:\n\n${truncatedContent}`,
        },
      ],
      max_tokens: 150,
      temperature: 0.5,
    });

    return response.choices[0]?.message?.content || "";
  } catch (error) {
    console.error("Error generating AI summary:", error);
    return "";
  }
}

export async function generateTags(content: string): Promise<string[]> {
  if (!process.env.OPENAI_API_KEY) {
    return [];
  }

  try {
    const truncatedContent = content.substring(0, 4000);

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are a helpful assistant that extracts relevant tags from web content. " +
            "Return 3-5 relevant tags as a comma-separated list.",
        },
        {
          role: "user",
          content: `Extract relevant tags from this content:\n\n${truncatedContent}`,
        },
      ],
      max_tokens: 50,
      temperature: 0.3,
    });

    const tagsString = response.choices[0]?.message?.content || "";
    return tagsString
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter((tag) => tag.length > 0);
  } catch (error) {
    console.error("Error generating tags:", error);
    return [];
  }
}
