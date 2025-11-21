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
    
    **Crucial Requirement**:
    Provide 3 to 5 specific ritual recommendations. 
    These rituals MUST specifically match the user's preferred time durations (${userData.ritualTime.join(", ")}). 
    If the user selected multiple times, provide rituals that fit those different time slots (e.g. one 3 min, one 9 min).
    Ensure variety in the types of rituals (include at least 3 different types such as Aromatherapy, Tea/Herbal Drink, Foot Bath, Acupressure/Massage, Breathing/Meditation, etc.).

    User Data:
    Nickname: ${userData.nickname}
    Work: ${userData.workType}, Rhythm: ${userData.schedule}
    Body Feel: Energy(${userData.energyLevel}/10), Tension(${userData.muscleTension}/10), Temp(${userData.tempFeel}/10)
    Symptoms: ${userData.constitutionSymptoms.join(", ")}
    Emotion: Stress(${userData.stressLevel}/10), Anxiety(${userData.anxietyLevel}/10)
    Sleep: ${userData.sleepDuration}, Issues: ${userData.sleepState.join(", ")}
    Habits: Caffeine(${userData.caffeine}), Water(${userData.waterIntake}), Relax Methods(${userData.relaxMethod.join(", ")})
    Ritual Goal: ${userData.ritualGoal}
    Preferred Ritual Types: ${userData.rituals.join(", ")}
    Preferred Times: ${userData.ritualTime.join(", ")}
    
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
                  duration: { type: Type.STRING, description: "The duration matching one of the user's choices (e.g. 3 min, 9 min)" },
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
        { duration: "3 min", name: "深呼吸", description: "簡單的呼吸練習", instruction: "吸氣4秒，憋氣7秒，吐氣8秒。" },
        { duration: "5 min", name: "舒緩伸展", description: "放鬆肩頸", instruction: "緩慢轉動頭部，放鬆肩膀。" },
        { duration: "7 min", name: "溫熱茶飲", description: "暖身補氣", instruction: "喝一杯溫熱的枸杞紅棗茶。" }
      ]
    };
  }
};