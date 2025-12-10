import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { MODEL_NAME, SYSTEM_INSTRUCTION, RESPONSE_SCHEMA } from "../constants";
import { EmotiAnalysis, AnalysisPayload, SocialContext } from "../types";

// Initialize the client.
// NOTE: Process.env.API_KEY is assumed to be available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeContext = async (
  payload: AnalysisPayload,
  context: SocialContext
): Promise<EmotiAnalysis> => {
  try {
    const parts: any[] = [];

    // Construct the payload based on input type
    if (payload.type === 'live') {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: payload.image,
        },
      });
      parts.push({
        inlineData: {
          mimeType: "audio/wav",
          data: payload.audio,
        },
      });
      parts.push({
        text: `Analyze the provided video frame and audio clip. Context: ${context}. Focus on this specific social context for the interpretation.`,
      });
    } else {
      parts.push({
        inlineData: {
          mimeType: payload.mimeType,
          data: payload.data,
        },
      });
      parts.push({
        text: `Analyze the provided video clip. Context: ${context}. Focus on this specific social context for the interpretation.`,
      });
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
      contents: {
        parts: parts,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text received from Gemini.");
    }

    const data = JSON.parse(text) as EmotiAnalysis;
    return {
      ...data,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};