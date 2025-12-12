export interface Ingredient {
  id: string;
  name: string;
  category: 'produce' | 'dairy' | 'meat' | 'pantry' | 'beverage' | 'other';
  quantity?: string;
}

export interface RecipeInstruction {
  text: string;
  image?: string; // Base64 image
  isGeneratingImage?: boolean; // UI state
}

export interface Recipe {
  title: string;
  time: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  ingredients: string[];
  instructions: RecipeInstruction[];
  calories?: number;
  mainImage?: string; // Base64 image
}

export interface ChefResponse {
  responseText: string;
  suggestedRecipe?: Recipe;
  detectedIngredients?: Ingredient[]; // In case the user adds more items via chat
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}