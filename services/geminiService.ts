import { GoogleGenAI } from "@google/genai";
import { MenuItem } from "../types";

// Initialize Gemini Client
// NOTE: In a production app, the key should be secured via a backend proxy.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const askMenuAssistant = async (
  query: string,
  menuItems: MenuItem[]
): Promise<string> => {
  try {
    const model = 'gemini-3-flash-preview';
    const menuContext = menuItems
      .map(item => `- ${item.name} ($${item.price}): ${item.description}`)
      .join('\n');

    const systemInstruction = `You are a helpful and witty restaurant assistant named "Restoe AI".
    You are helping a cashier or customer with the menu.
    
    Here is the current menu:
    ${menuContext}
    
    Answer questions about ingredients, recommendations, or pricing based ONLY on this menu.
    If asked for recommendations, suggest specific items from the list.
    Keep answers concise (under 50 words) unless asked for details.`;

    const response = await ai.models.generateContent({
      model,
      contents: query,
      config: {
        systemInstruction,
      }
    });

    return response.text || "I couldn't generate a response at the moment.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I'm having trouble connecting to the kitchen AI right now.";
  }
};