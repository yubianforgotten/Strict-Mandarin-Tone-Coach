import { GoogleGenAI } from "@google/genai";
import { ToneAnalysisResult } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

export const analyzeTone = async (
  audioBase64: string,
  targetText: string
): Promise<ToneAnalysisResult> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }

  const ai = new GoogleGenAI({ apiKey });

  // Using the model optimized for audio tasks as per guidelines
  // 'gemini-2.5-flash-native-audio-preview-12-2025' is recommended for audio tasks
  const modelId = "gemini-2.5-flash-native-audio-preview-12-2025";

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
      },
      contents: {
        parts: [
          {
            text: `Target Text: ${targetText}`,
          },
          {
            inlineData: {
              mimeType: "audio/webm; codecs=opus", // Common browser recording format
              data: audioBase64,
            },
          },
        ],
      },
    });

    const responseText = response.text;

    if (!responseText) {
      throw new Error("Empty response from AI");
    }

    // Clean up markdown if present (though system instruction says not to)
    const jsonString = responseText.replace(/```json\n?|\n?```/g, "").trim();
    const result: ToneAnalysisResult = JSON.parse(jsonString);

    return result;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
