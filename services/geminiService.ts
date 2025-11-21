import { GoogleGenAI, Type } from "@google/genai";
import { UserData, AIAnalysisResult } from "../types";

const apiKey = process.env.API_KEY;

if (!apiKey) {
  console.error("API_KEY is missing in environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || "" });

export const analyzeWellness = async (userData: UserData): Promise<AIAnalysisResult> => {
  const prompt = `
    Act as an expert Eastern herbalist and modern wellness coach named "Üxii".
    Analyze the following user data to determine their "Body-Mind Type" (e.g., Anxiety Type, Fatigue Type, Cold-Deficiency Type, Yin-Deficiency Fire Type, etc.).
    Provide 3 key insights and 3 specific ritual recommendations based on their preferred duration and needs.
    
    User Data:
    Nickname: ${userData.nickname}
    Work: ${userData.workType}, Rhythm: ${userData.schedule}
    Body Feel: Energy(${userData.energyLevel}/10), Tension(${userData.muscleTension}/10), Temp(${userData.tempFeel}/10)
    Symptoms: ${userData.constitutionSymptoms.join(", ")}
    Emotion: Stress(${userData.stressLevel}/10), Anxiety(${userData.anxietyLevel}/10)
    Sleep: ${userData.sleepDuration}, Issues: ${userData.sleepState.join(", ")}
    Habits: Caffeine(${userData.caffeine}), Water(${userData.waterIntake})
    Ritual Goal: ${userData.ritualGoal}
    Preferred Ritual Types: ${userData.rituals.join(", ")}
    Preferred Time: ${userData.ritualTime}
    
    Tone: Warm, empathetic, soothing, like a best friend ("閨蜜"). Use traditional Chinese medicine concepts gently.
    Language: Traditional Chinese (Taiwan).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, description: "The user's body-mind type (e.g., 氣虛焦慮型)" },
            summary: { type: Type.STRING, description: "A warm, short summary sentence addressing the user by nickname." },
            insights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
              },
            },
            rituals: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  duration: { type: Type.STRING, description: "e.g. 3 min, 5 min" },
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  instruction: { type: Type.STRING, description: "Brief how-to" },
                },
              },
            },
          },
        },
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AIAnalysisResult;
    } else {
        throw new Error("Empty response from AI");
    }
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback mock data in case of error to prevent app crash
    return {
      type: "平衡調理型",
      summary: `${userData.nickname}，系統似乎有點繁忙，但請放心，深呼吸是最好的修復。`,
      insights: [
        { title: "需要暫停", description: "你的身體正在發出休息的訊號。" },
        { title: "補充水分", description: "最近可能水分攝取不足，影響了循環。" },
        { title: "情緒釋放", description: "給自己一點空間釋放壓力。" }
      ],
      rituals: [
        { duration: "3 分鐘", name: "深呼吸", description: "簡單的呼吸練習", instruction: "吸氣4秒，憋氣7秒，吐氣8秒。" }
      ]
    };
  }
};
