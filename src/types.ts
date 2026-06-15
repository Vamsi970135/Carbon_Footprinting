export interface Profile {
  userId?: string;
  carKmPerWeek: number;
  carType: "petrol" | "diesel" | "hybrid" | "electric";
  transitHoursPerWeek: number;
  flightsPerYear: number;
  electricityKwhPerMonth: number;
  gasKwhPerMonth: number;
  hasSolar: boolean;
  dietType: "meat-heavy" | "balanced" | "low-meat" | "vegetarian" | "vegan";
  foodWaste: "frequent" | "moderate" | "minimal";
  shoppingHabits: "high" | "moderate" | "minimal";
  recycleHabits: "all" | "some" | "none";
}

export interface FootprintBreakdown {
  transport: number; // in kg CO2e / year
  energy: number;    // in kg CO2e / year
  diet: number;      // in kg CO2e / year
  consumption: number; // in kg CO2e / year
  total: number;     // in metric tons / year (kg / 1000)
}

export interface TrackerLog {
  id: string;
  userId?: string;
  date: string; // ISO String (date only, e.g., '2026-06-11')
  category: "transport" | "energy" | "diet" | "consumption";
  action: string; // Description like "Took bus instead of driving"
  co2SavedKg: number; // Positive float of kg saved
  createdAt?: string; // timestamp
}

export interface CustomChallenge {
  id: string;
  userId?: string;
  title: string;
  category: "transport" | "energy" | "diet" | "consumption";
  difficulty: "easy" | "medium" | "hard";
  impact: "low" | "medium" | "high";
  description: string;
  co2SavingsKgPerYear: number;
  completedAt?: string; // date string if achieved
}

export interface AICoachFeedback {
  assessment: string; // markdown insights
  recommendations: CustomChallenge[]; // AI-tailored challenges
  fetchedAt?: string; // ISO timestamp
}

export interface ChatMessage {
  id: string;
  userId?: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  createdAt?: string;
}

export interface Goal {
  id: string;
  userId?: string;
  title: string;
  targetDate: string; // e.g. '2026-12'
  targetReductionPercent: number; // e.g. 20
  currentProgressPercent: number;
  createdAt: string;
}

export interface OffsetPledge {
  id: string;
  title: string;
  category: "transport" | "energy" | "diet" | "consumption";
  savingsInfo: string;
  co2SavingsKgPerYear: number;
  description: string;
  pledgedAt?: string;
}

export interface Badge {
  id: string;
  title: string;
  level: "beginner" | "warrior" | "champion";
  description: string;
  icon: string;
  unlocked: boolean;
  progressText: string;
}

