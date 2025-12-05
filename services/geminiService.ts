import { GoogleGenAI, Type } from "@google/genai";
import { Strain } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY is missing in process.env");
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is set.");
  }
  return new GoogleGenAI({ apiKey });
};

export const rewriteDescription = async (strainName: string, currentDescription: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const prompt = `Rewrite the following description for the cannabis strain "${strainName}". 
    Make it engaging, professional, and sophisticated. Keep it under 120 words.
    
    Current Description:
    ${currentDescription}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || currentDescription;
  } catch (error) {
    console.error("Error rewriting description:", error);
    throw error;
  }
};

export const completeStrainInfo = async (strain: Partial<Strain>): Promise<Partial<Strain>> => {
  try {
    const ai = getAiClient();
    const prompt = `Complete the missing information for the cannabis strain "${strain.name}".
    Provide a JSON response with the following fields:
    - type (Sativa, Indica, or Hybrid)
    - most_common_terpene
    - description (a short summary)
    - thc_level (an estimated percentage range, e.g., "18-22%")
    
    Only provide values based on general botanical knowledge of this strain.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING },
            most_common_terpene: { type: Type.STRING },
            description: { type: Type.STRING },
            thc_level: { type: Type.STRING },
          }
        }
      }
    });

    const jsonStr = response.text;
    if (!jsonStr) throw new Error("No data returned from AI");
    
    return JSON.parse(jsonStr);
  } catch (error) {
    console.error("Error completing info:", error);
    throw error;
  }
};