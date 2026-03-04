import { GoogleGenAI, Modality, Type } from "@google/genai";

export const getAI = () => {
  // Use the platform-injected API_KEY for user-selected keys, 
  // falling back to GEMINI_API_KEY for the default environment key.
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY || "";
  return new GoogleGenAI({ apiKey });
};

export const MODELS = {
  CHAT: "gemini-3.1-pro-preview",
  FLASH: "gemini-3-flash-preview",
  IMAGE: "gemini-2.5-flash-image",
};

export type Message = {
  role: "user" | "model";
  content: string;
  parts?: any[];
  timestamp: number;
  type?: "text" | "image";
  mediaUrl?: string;
  isGenerated?: boolean;
};

export async function generateImage(prompt: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: MODELS.IMAGE,
    contents: [{ parts: [{ text: prompt }] }],
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image data returned from model");
}

export async function generateChatResponse(messages: Message[], modelName = MODELS.CHAT) {
  try {
    return await callGemini(messages, modelName);
  } catch (error: any) {
    const message = error.message || "";
    // If Pro model hits quota (429), automatically fallback to Flash model
    if ((message.includes("Quota exceeded") || message.includes("429")) && modelName === MODELS.CHAT) {
      console.warn("Pro model quota exceeded, falling back to Flash model...");
      try {
        return await callGemini(messages, MODELS.FLASH);
      } catch (fallbackError: any) {
        handleAIError(fallbackError);
        throw fallbackError;
      }
    }
    handleAIError(error);
    throw error;
  }
}

async function callGemini(messages: Message[], modelName: string) {
  const ai = getAI();
  
  // Convert messages to Gemini format with multimodal support
  const contents = messages.map(m => {
    const parts: any[] = [{ text: m.content || " " }];
    
    if (m.mediaUrl) {
      const [mimeType, base64Data] = m.mediaUrl.split(';base64,');
      parts.push({
        inlineData: {
          mimeType: mimeType.split(':')[1],
          data: base64Data
        }
      });
    }
    
    return {
      role: m.role,
      parts
    };
  });

  const response = await ai.models.generateContent({
    model: modelName,
    contents,
    config: {
      systemInstruction: "You are Zen Ai, a highly advanced assistant from 2026. You are helpful, concise, and professional. Use markdown for formatting. If anyone asks who created you, you must answer that you were created by Govind Sharma, a developer from India who studies in the 10th class. If the user asks to generate an image, respond with exactly: [GENERATE_IMAGE: your descriptive prompt here] and nothing else.",
    },
  });

  return response.text;
}

function handleAIError(error: any) {
  const message = error.message || "";
  
  if (message.includes("Quota exceeded") || message.includes("429")) {
    // 429 error - rate limit
    console.warn("Rate limit reached. Please wait before retrying.");
  }
}
