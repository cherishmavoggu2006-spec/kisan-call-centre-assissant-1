
import { GoogleGenAI, Type } from "@google/genai";
import { AssistantResponse, KCCRecord, DiagnosisResult, AppLanguage } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const LANG_MAP = {
  [AppLanguage.ENGLISH]: "English",
  [AppLanguage.HINDI]: "Hindi",
  [AppLanguage.TELUGU]: "Telugu"
};

/**
 * Detects the language of a query text.
 */
export const detectLanguage = async (text: string): Promise<AppLanguage> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Identify the language of this agricultural query: "${text}". 
    Respond ONLY with one of these codes: 'en', 'hi', 'te'.`,
    config: {
      temperature: 0.1
    }
  });
  
  const code = response.text?.trim().toLowerCase() as AppLanguage;
  return Object.values(AppLanguage).includes(code) ? code : AppLanguage.ENGLISH;
};

/**
 * Translates and humanizes a structured English offline response.
 */
export const translateOfflineResult = async (
  result: AssistantResponse,
  targetLang: AppLanguage
): Promise<AssistantResponse> => {
  if (targetLang === AppLanguage.ENGLISH) return result;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Act as a native ${LANG_MAP[targetLang]} speaker and expert agricultural advisor. 
    Translate and polish the following advice into natural, human-like ${LANG_MAP[targetLang]}.
    
    If the source content or intended advice is informal, rewrite it with clarity and professional warmth.
    - Respond 100% in ${LANG_MAP[targetLang]}.
    - Use natural regional idioms where appropriate.
    - Keep sentences clear and short.
    
    Data:
    Title: ${result.title}
    Summary: ${result.summary}
    Key Points: ${result.keyPoints.join(" | ")}
    Instructions: ${result.instructions.join(" | ")}
    Dosage: ${result.dosage || 'N/A'}
    Safety: ${result.safetyNotes || 'N/A'}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
          dosage: { type: Type.STRING },
          safetyNotes: { type: Type.STRING }
        },
        required: ["title", "summary", "keyPoints", "instructions"]
      }
    }
  });

  const translated = JSON.parse(response.text || "{}");
  return {
    ...result,
    title: translated.title,
    summary: translated.summary,
    keyPoints: translated.keyPoints,
    instructions: translated.instructions,
    dosage: translated.dosage !== 'N/A' ? translated.dosage : result.dosage,
    safetyNotes: translated.safetyNotes !== 'N/A' ? translated.safetyNotes : result.safetyNotes
  };
};

/**
 * Generates an online answer with a native speaker persona.
 */
export const getOnlineAnswer = async (
  query: string,
  context: KCCRecord[],
  targetLang: AppLanguage,
  k: number = 3
): Promise<AssistantResponse> => {
  const langName = LANG_MAP[targetLang];
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `A farmer asks: "${query}"

Context (retrieved documents):
${context.map((doc, i) => `- Source ${i + 1}: Q: "${doc.question}" A: "${doc.answer}"`).join("\n")}

Task:
Act as a native speaker of ${langName}. Rewrite any informal queries or retrieved data into polished, human-like ${langName} advice. 
Strictly follow the JSON structure: Title, Summary, Key Points, Action Steps.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
          dosage: { type: Type.STRING },
          safetyNotes: { type: Type.STRING },
          citation: { type: Type.STRING },
          confidence: { type: Type.STRING }
        },
        required: ["title", "summary", "keyPoints", "instructions", "citation", "confidence"]
      },
      systemInstruction: `You are a native ${langName} speaking agricultural expert. 
      If the user's query uses slang or is informal, respond with high clarity, proper grammar, and a natural human tone in ${langName}.
      Do not mix English unless for technical chemical/brand names.
      Ensure the response is structured, encouraging, and highly practical.`
    }
  });

  return JSON.parse(response.text || "{}");
};

export const analyzeCropHealth = async (base64Image: string, mimeType: string, targetLang: AppLanguage): Promise<DiagnosisResult> => {
  const langName = LANG_MAP[targetLang];
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: mimeType } },
        { text: `Analyze this crop as a native ${langName} expert. Respond strictly in natural ${langName}.` }
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          status: { type: Type.STRING, enum: ["Healthy", "Disease", "Pest", "Deficiency"] },
          diagnosis: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
          voiceText: { type: Type.STRING }
        },
        required: ["status", "diagnosis", "confidence", "recommendations", "voiceText"]
      },
      systemInstruction: `You are a native ${langName} plant pathologist. Use natural, human-like spoken flow in your voiceText field.`
    }
  });

  return JSON.parse(response.text || "{}");
};
