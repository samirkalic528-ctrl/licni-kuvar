import { GoogleGenAI, Type } from "@google/genai";
import { Ingredient, ChefResponse, Recipe } from "../types";

const ingredientSchema = {
  type: Type.OBJECT,
  properties: {
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Unique identifier" },
          name: { type: Type.STRING, description: "Name of the food item" },
          category: { 
            type: Type.STRING, 
            enum: ['produce', 'dairy', 'meat', 'pantry', 'beverage', 'other'],
            description: "Category of the food" 
          },
          quantity: { type: Type.STRING, description: "Estimated quantity (e.g., '1 bottle', 'approx 500g', 'a few')" }
        },
        required: ["id", "name", "category"]
      }
    }
  },
  required: ["ingredients"]
};

const chefChatSchema = {
  type: Type.OBJECT,
  properties: {
    responseText: {
      type: Type.STRING,
      description: "Conversational response. If the user asks in Serbian, reply in Serbian."
    },
    suggestedRecipe: {
      type: Type.OBJECT,
      description: "A structured recipe if the user asked for one or if you are suggesting one.",
      properties: {
        title: { type: Type.STRING },
        time: { type: Type.STRING, description: "Preparation time" },
        difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
        ingredients: { type: Type.ARRAY, items: { type: Type.STRING } },
        instructions: { 
          type: Type.ARRAY, 
          items: { 
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING, description: "The instruction text" }
            },
            required: ["text"]
          } 
        },
        calories: { type: Type.NUMBER }
      },
      required: ["title", "time", "difficulty", "ingredients", "instructions"]
    },
    newIngredients: {
      type: Type.ARRAY,
      description: "If the user mentions they have other items not in the list, add them here.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          category: { type: Type.STRING, enum: ['produce', 'dairy', 'meat', 'pantry', 'beverage', 'other'] }
        }
      }
    }
  },
  required: ["responseText"]
};

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing from environment variables");
    }
    this.ai = new GoogleGenAI({ apiKey: apiKey || "" });
  }

  async analyzeFridgeImage(base64Image: string, mimeType: string): Promise<Ingredient[]> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: {
          parts: [
            {
              inlineData: {
                data: base64Image,
                mimeType: mimeType,
              },
            },
            {
              text: "Analyze this image of a fridge or pantry. List all identifiable food ingredients. Categorize them correctly. Return JSON.",
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: ingredientSchema,
        },
      });

      const text = response.text;
      if (!text) throw new Error("No response text from Gemini");
      const data = JSON.parse(text);
      return data.ingredients as Ingredient[];
    } catch (error) {
      console.error("Error analyzing fridge:", error);
      throw error;
    }
  }

  async generateImage(prompt: string, previousImageBase64?: string): Promise<string | null> {
    try {
      const parts: any[] = [];

      if (previousImageBase64) {
        // Extract base64 data and mime type from Data URL
        const matches = previousImageBase64.match(/^data:(.+);base64,(.+)$/);
        if (matches) {
          const mimeType = matches[1];
          const data = matches[2];
          parts.push({
            inlineData: {
              data: data,
              mimeType: mimeType,
            },
          });
          // Instruction to use the previous image as a base
          parts.push({ 
            text: `Based on this image of the previous cooking step, generate the next step: ${prompt}. Maintain visual consistency with the ingredients, cookware, and style shown in the previous image.` 
          });
        } else {
          // Fallback if regex fails
          parts.push({ text: prompt });
        }
      } else {
        parts.push({ text: prompt });
      }

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: parts
        }
      });

      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
      return null;
    } catch (error) {
      console.error("Error generating image:", error);
      return null;
    }
  }

  async chatWithChef(
    currentIngredients: Ingredient[],
    history: { role: string; text: string }[],
    newMessage: string
  ): Promise<ChefResponse> {
    try {
      const contextString = `
        Available Ingredients: ${currentIngredients.map(i => i.name).join(', ')}.
      `;

      const systemInstruction = `
        You are a world-class chef AI. 
        Your goal is to suggest delicious recipes based on the available ingredients in the user's fridge.
        
        Rules:
        1. If the user writes in Serbian (or Croatian/Bosnian), you MUST reply in that language.
        2. If the user writes in English, reply in English.
        3. Be creative. You can assume basic pantry staples (oil, salt, pepper, basic spices) exist even if not listed.
        4. If you suggest a specific recipe, ensure you populate the 'suggestedRecipe' field in the JSON response so the UI can display a nice card.
        5. If the user mentions extra ingredients they have (e.g. "I also have eggs"), add them to 'newIngredients'.
      `;

      const contents = [
        { role: 'user', parts: [{ text: systemInstruction + "\n" + contextString }] },
        ...history.map(h => ({ role: h.role, parts: [{ text: h.text }] })),
        { role: 'user', parts: [{ text: newMessage }] }
      ];

      const response = await this.ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: chefChatSchema,
        },
      });

      const text = response.text;
      if (!text) throw new Error("No response from Gemini");
      
      const parsed = JSON.parse(text);
      
      let finalRecipe: Recipe | undefined = undefined;

      if (parsed.suggestedRecipe) {
        // Map the parsed recipe to our internal type
        finalRecipe = {
          title: parsed.suggestedRecipe.title,
          time: parsed.suggestedRecipe.time,
          difficulty: parsed.suggestedRecipe.difficulty,
          ingredients: parsed.suggestedRecipe.ingredients,
          instructions: parsed.suggestedRecipe.instructions.map((i: any) => ({
             text: i.text,
             image: undefined
          })),
          calories: parsed.suggestedRecipe.calories,
        };

        // Automatically generate a main hero image for the recipe
        // We do this in parallel to not block the main response logic too much, 
        // but here we will await it to provide a complete initial card.
        const imagePrompt = `Professional food photography of ${finalRecipe.title}, delicious, restaurant quality, 4k`;
        const heroImage = await this.generateImage(imagePrompt);
        if (heroImage) {
          finalRecipe.mainImage = heroImage;
        }
      }
      
      return {
        responseText: parsed.responseText,
        suggestedRecipe: finalRecipe,
        detectedIngredients: parsed.newIngredients ? parsed.newIngredients.map((i: any) => ({
          id: Date.now().toString() + Math.random(),
          name: i.name,
          category: i.category || 'other'
        })) : undefined
      };

    } catch (error) {
      console.error("Error chatting with chef:", error);
      return {
        responseText: "Sorry, I burned the soufflé! (Internal Error)",
      };
    }
  }
}

export const geminiService = new GeminiService();