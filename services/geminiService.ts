
import { GoogleGenAI, Type } from "@google/genai";
import { LifeArea, UserProfile, Book, Recommendation, HealthPlan, Recipe, StudyTechnique, WorkoutRoutine } from "../types";

// Always use process.env.API_KEY directly and use the named parameter as per guidelines
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getBookRecommendations = async (profile: UserProfile): Promise<Book[]> => {
  const prompt = `Based on a ${profile.age}-year-old male teen interested in ${profile.interests.join(', ')} and aiming for ${profile.goals.join(', ')}, recommend 4 classic and modern books that teach success, discipline, and practical life skills.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            author: { type: Type.STRING },
            category: { type: Type.STRING },
            summary: { type: Type.STRING },
            whyRead: { type: Type.STRING },
          },
          required: ["title", "author", "category", "summary", "whyRead"]
        }
      }
    }
  });

  return JSON.parse(response.text || '[]');
};

export const getVegRecipes = async (age: number): Promise<Recipe[]> => {
  const prompt = `Provide 3 healthy vegetarian recipes that a ${age} year old can cook themselves. Focus on high protein and simplicity.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
            instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
            difficulty: { type: Type.STRING },
            prepTime: { type: Type.STRING }
          },
          required: ["name", "ingredients", "instructions", "difficulty", "prepTime"]
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};

export const getStudyTechniques = async (): Promise<StudyTechnique[]> => {
  const prompt = `List 4 powerful study techniques. Include modern ones like Pomodoro/Active Recall and effective classic methods.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            type: { type: Type.STRING },
            description: { type: Type.STRING },
            howTo: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["name", "type", "description", "howTo"]
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};

export const getWorkoutProtocols = async (profile: UserProfile): Promise<WorkoutRoutine[]> => {
  const prompt = `Provide 3 effective workout routines for a ${profile.age} year old male aiming for ${profile.goals.join(', ')}. Include a "Push Day", "Pull Day", and a "Mobility/Core" routine. Use standard exercise names.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  sets: { type: Type.STRING },
                  reps: { type: Type.STRING },
                  benefit: { type: Type.STRING }
                },
                required: ["name", "sets", "reps", "benefit"]
              }
            }
          },
          required: ["category", "title", "description", "exercises"]
        }
      }
    }
  });
  return JSON.parse(response.text || '[]');
};

export const getHealthPlan = async (profile: UserProfile): Promise<HealthPlan> => {
  const prompt = `Calculate calories and macronutrients for a ${profile.age} year old male, weight ${profile.weight}kg, height ${profile.height}cm, with ${profile.activityLevel} activity level. Provide a goal-oriented plan for physical development.`;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          dailyCalories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER },
          carbs: { type: Type.NUMBER },
          fats: { type: Type.NUMBER },
          workoutType: { type: Type.STRING },
          focus: { type: Type.STRING }
        },
        required: ["dailyCalories", "protein", "carbs", "fats", "workoutType", "focus"]
      }
    }
  });
  return JSON.parse(response.text || '{}');
};

export const getDailyGuidance = async (area: LifeArea, profile: UserProfile): Promise<Recommendation> => {
  const prompt = `Provide a single high-impact daily guidance recommendation for a ${profile.age}-year-old male for the life area: ${area}. 
  His current interests are ${profile.interests.join(', ')} and goals are ${profile.goals.join(', ')}. 
  Focus on building discipline and practical habits.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          area: { type: Type.STRING },
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          actionSteps: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
        },
        required: ["area", "title", "description", "actionSteps"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const streamMentorChat = async (message: string, profile: UserProfile, history: any[]) => {
  const chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `You are a professional life coach and mentor for young people. Tone: encouraging, articulate, and practical. Focus areas: discipline, career planning, money management, and healthy living. User profile: Age ${profile.age}, Weight ${profile.weight}kg.`
    }
  });
  return chat.sendMessageStream({ message });
};
