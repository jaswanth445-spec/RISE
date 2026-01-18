
export enum LifeArea {
  MINDSET = 'Mindset',
  STUDIES = 'Studies',
  MONEY = 'Money',
  DIET = 'Diet',
  CAREER = 'Career',
  HEALTH = 'Health',
  COOKING = 'Cooking',
  WORKOUT = 'Workout'
}

export interface Book {
  title: string;
  author: string;
  category: LifeArea;
  summary: string;
  whyRead: string;
}

export interface Recommendation {
  area: LifeArea;
  title: string;
  description: string;
  actionSteps: string[];
}

export interface UserProfile {
  age: number;
  weight: number;
  height: number;
  activityLevel: 'sedentary' | 'moderate' | 'active';
  interests: string[];
  goals: string[];
  religion?: string;
}

export interface Habit {
  id: string;
  name: string;
  completions: boolean[];
}

export interface HealthPlan {
  dailyCalories: number;
  protein: number;
  carbs: number;
  fats: number;
  workoutType: string;
  focus: string;
}

export interface Recipe {
  name: string;
  ingredients: string[];
  instructions: string[];
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prepTime: string;
}

export interface StudyTechnique {
  name: string;
  type: 'Modern' | 'Ancient' | 'Classic';
  description: string;
  howTo: string[];
}

export interface WorkoutRoutine {
  category: string;
  title: string;
  description: string;
  exercises: { name: string; sets: string; reps: string; benefit: string }[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
