export interface UserData {
  // Page 1
  nickname: string;
  
  // Page 2: Basic Info
  age?: string;
  gender?: string;
  schedule?: string; // early, normal, night owl
  workType?: string;
  lifePace?: string; // fast, normal, slow
  discomfortTime?: string; // morning, afternoon, evening, late night

  // Page 3: Body State
  energyLevel: number;
  muscleTension: number;
  stomachBurden: number;
  tempFeel: number; // 1=Cold, 10=Hot
  headPressure: number;

  // Page 3: Emotion
  stressLevel: number;
  anxietyLevel: number;
  moodSwing: number;
  dailyTension: number;
  lifeSatisfaction: number;

  // Page 3: Sleep
  sleepDuration?: string;
  sleepState: string[]; // Multiple choice
  wakeUpSpirit: number;

  // Page 3: Constitution (Herbal)
  constitutionSymptoms: string[];

  // Page 4: Habits
  caffeine: string;
  waterIntake: string;
  exercise: string;
  relaxMethod: string[]; // Changed to array for multi-select

  // Page 5: Preferences
  rituals: string[];
  ritualGoal: string;
  ritualTime: string[]; // Changed to array for multi-select

  // Page 7: Lead
  email?: string;
}

export interface AIAnalysisResult {
  type: string;
  summary: string;
  insights: {
    title: string;
    description: string;
  }[];
  rituals: {
    duration: string;
    name: string;
    description: string;
    instruction: string;
  }[];
}

export enum AppStep {
  HERO = 0,
  BASIC_INFO = 1,
  BODY_STATE = 2,
  HABITS = 3,
  PREFERENCES = 4,
  ANALYZING = 5,
  RESULTS = 6,
  LEAD_CAPTURE = 7,
  THANK_YOU = 8,
}