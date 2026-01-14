import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const analyzeFileContent = async (fileName: string, content: string, userPrompt?: string): Promise<string> => {
  const ai = getAIClient();
  const model = "gemini-3-flash-preview"; // Good speed/cost balance for text analysis
  
  const defaultPrompt = `Analyze the following file content named "${fileName}". 
  Provide a concise summary of what this file does, key logic if it is code, or main points if it is text.
  Return the response in Markdown format.`;

  const finalPrompt = userPrompt ? `Context: File "${fileName}".\n\n${userPrompt}\n\nFile Content