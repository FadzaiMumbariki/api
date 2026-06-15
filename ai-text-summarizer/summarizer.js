require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");
const OpenAI = require("openai");

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY });

async function summarizeText(text) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: "You are a highly skilled summarizer. Provide a clear, concise summary that captures the key points of the given text. Keep the summary focused and avoid unnecessary details." },
            { text: `Please summarize the following text:\n\n${text}` }
          ]
        }
      ],
      config: { temperature: 0.3 }
    });
    return response.text;
  } catch (googleError) {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error(`Google API failed (${googleError.message}) and OpenAI fallback is missing an API key.`);
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a highly skilled summarizer. Provide a clear, concise summary that captures the key points of the given text. Keep the summary focused and avoid unnecessary details.",
        },
        {
          role: "user",
          content: `Please summarize the following text:\n\n${text}`,
        },
      ],
      temperature: 0.3,
    });
    return response.choices[0].message.content;
  }
}

const sampleText = `
Artificial intelligence (AI) is intelligence demonstrated by machines, 
as opposed to natural intelligence displayed by animals including humans. 
Leading AI textbooks define the field as the study of 'intelligent agents': 
any system that perceives its environment and takes actions that maximize its 
chance of achieving its goals. Some popular accounts use the term 'artificial 
intelligence' to describe machines that mimic 'cognitive' functions that humans 
associate with other human minds, such as 'learning' and 'problem solving
`;

async function main() {
  try {
    console.log("Generating summary...\n");
    const summary = await summarizeText(sampleText);
    console.log("=== Summary ===\n");
    console.log(summary);
  } catch (error) {
    console.error("Error:", error.message);
  }
}

main();
