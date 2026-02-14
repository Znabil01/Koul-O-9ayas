
import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, AnalysisResponse } from "../types";

export const analyzeMealImage = async (
  base64Image: string,
  userProfile: UserProfile
): Promise<AnalysisResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image,
            },
          },
          {
            text: `En tant qu'expert nutritionniste Koul O'9ayas (Digit4U), analyse ce repas pour un utilisateur vivant à/en: ${userProfile.country}.
            
            Profil utilisateur:
            - Objectif: ${userProfile.goal}
            - Âge: ${userProfile.age} ans
            - Sexe: ${userProfile.gender}
            - Taille: ${userProfile.height}cm
            - Poids: ${userProfile.weight}kg
            - Préférences/Allergies: ${userProfile.preferences}
  
            Tâches:
            1. Identification: Reconnais les plats et ingrédients. Utilise les termes locaux du pays (${userProfile.country}) si applicable.
            2. Portion: Estime la taille de la portion.
            3. Calcul Nutritionnel: Estime Calories, Protéines, Glucides, Lipides, Sodium, Potassium, Graisses saturées, Cholestérol, Sucre, et Fibres.
            4. Index Glycémique: Estime si l'IG est "Low", "Medium" ou "High".
            5. Score Santé: Note de 10 basée sur l'objectif et la culture locale.
            6. Conseil Expert: Suggère une alternative saine disponible localement.`
          }
        ]
      },
      config: {
        systemInstruction: "Tu es 'Koul O'9ayas', expert en nutrition (Digit4U). Tu réponds en français. Tes conseils doivent tenir compte du pays de l'utilisateur. Format de réponse: JSON strict.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            visualAnalysis: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            healthScore: {
              type: Type.NUMBER
            },
            warning: {
              type: Type.STRING
            },
            alternative: {
              type: Type.STRING
            },
            nutrients: {
              type: Type.OBJECT,
              properties: {
                calories: { type: Type.NUMBER },
                protein: { type: Type.NUMBER },
                carbs: { type: Type.NUMBER },
                fat: { type: Type.NUMBER },
                sodium: { type: Type.NUMBER },
                potassium: { type: Type.NUMBER },
                saturatedFat: { type: Type.NUMBER },
                cholesterol: { type: Type.NUMBER },
                sugar: { type: Type.NUMBER },
                fiber: { type: Type.NUMBER },
                glycemicIndex: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
                servingSize: { type: Type.STRING }
              },
              required: ["calories", "protein", "carbs", "fat", "glycemicIndex", "servingSize"]
            },
            explanation: {
              type: Type.STRING
            }
          },
          required: ["visualAnalysis", "healthScore", "warning", "alternative", "nutrients", "explanation"]
        }
      }
    });

    if (!response.text) {
      throw new Error("L'API n'a retourné aucun contenu.");
    }

    return JSON.parse(response.text) as AnalysisResponse;
  } catch (error) {
    console.error("Erreur API NutriVision:", error);
    throw new Error("Erreur d'analyse. Veuillez réessayer.");
  }
};
