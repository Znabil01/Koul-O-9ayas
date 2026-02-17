
import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, AnalysisResponse } from "../types";

export const analyzeMealImage = async (
  base64Image: string,
  userProfile: UserProfile
): Promise<AnalysisResponse> => {
  // 1. Initialisation avec la clé d'environnement Vite
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error("ERREUR : La clé API VITE_GEMINI_API_KEY est introuvable !");
    throw new Error("Configuration manquante : Clé API non détectée.");
  }

  const genAI = new GoogleGenAI(apiKey);

  // 2. Configuration du modèle (Nom correct et Mode JSON)
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          visualAnalysis: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          healthScore: { type: Type.NUMBER },
          warning: { type: Type.STRING },
          alternative: { type: Type.STRING },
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
          explanation: { type: Type.STRING }
        },
        required: ["visualAnalysis", "healthScore", "warning", "alternative", "nutrients", "explanation"]
      }
    },
    // Instruction système pour définir le comportement de l'IA
    systemInstruction: "Tu es 'Koul O'9ayas', expert en nutrition (Digit4U). Tu réponds en français. Tes conseils doivent tenir compte de la culture culinaire du pays de l'utilisateur. Format de réponse: JSON strict."
  });

  try {
    // 3. Appel de génération de contenu
    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image
              }
            },
            {
              text: `Analyse ce repas pour un utilisateur vivant à/en: ${userProfile.country || 'Maroc'}.
              
              Profil utilisateur:
              - Objectif: ${userProfile.goal}
              - Âge: ${userProfile.age} ans
              - Sexe: ${userProfile.gender}
              - Taille: ${userProfile.height}cm
              - Poids: ${userProfile.weight}kg
              - Préférences: ${userProfile.preferences}`
            }
          ]
        }
      ]
    });

    const response = await result.response;
    const text = response.text();

    if (!text) {
      throw new Error("L'API n'a retourné aucun contenu.");
    }

    // 4. Parsing du résultat JSON
    return JSON.parse(text) as AnalysisResponse;

  } catch (error) {
    console.error("Erreur API NutriVision:", error);
    throw new Error("Erreur d'analyse. Vérifiez votre clé API et votre connexion.");
  }
};
