
export enum HealthGoal {
  WEIGHT_LOSS = 'Perte de poids',
  HYPERTENSION = 'Baisser la tension',
  MUSCLE_GAIN = 'Prise de masse',
  DIABETIC = 'Régime Diabétique',
  CHOLESTEROL = 'Réduire le cholestérol',
  ENERGY_BOOST = 'Énergie & Vitalité',
  ATHLETE_PERF = 'Performance sportive',
  DETOX = 'Rééquilibrage / Détox',
  RAMADAN_MODE = 'Suivi Ramadan'
}

export interface UserProfile {
  age: number;
  gender: 'M' | 'F';
  height: number;
  weight: number;
  goal: HealthGoal;
  preferences: string;
  country: string;
}

export interface Nutrient {
  label: string;
  value: number;
  unit: string;
  isWarning?: boolean;
}

export interface AnalysisResponse {
  visualAnalysis: string[];
  healthScore: number;
  warning: string;
  alternative: string;
  nutrients: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    sodium: number;
    potassium: number;
    saturatedFat: number;
    cholesterol: number;
    sugar: number;
    fiber: number;
    glycemicIndex: 'Low' | 'Medium' | 'High';
    servingSize: string;
  };
  explanation: string;
}

export interface MealRecord {
  id: string;
  timestamp: Date;
  imageUrl: string;
  analysis: AnalysisResponse;
}
