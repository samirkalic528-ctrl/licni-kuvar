import React from 'react';
import { Recipe } from '../types';
import { ChefHat, Clock, Flame, List, CheckCircle2, Camera, Loader2 } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe | null;
  onGenerateStepImage?: (stepIndex: number) => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onGenerateStepImage }) => {
  if (!recipe) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-50 rounded-xl border border-gray-200 text-center">
         <div className="p-4 bg-green-100 rounded-full mb-4">
           <ChefHat className="w-8 h-8 text-green-600" />
         </div>
         <h2 className="text-lg font-semibold text-gray-700">No Recipe Selected</h2>
         <p className="text-sm text-gray-500 mt-2 max-w-xs">
           Chat with the chef to generate a recipe based on your ingredients.
         </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col overflow-hidden">
      {/* Header Image / Title Area */}
      <div className="relative">
        {recipe.mainImage ? (
          <div className="w-full h-48 overflow-hidden">
            <img 
              src={recipe.mainImage} 
              alt={recipe.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          </div>
        ) : (
          <div className="h-24 bg-green-600" />
        )}
        
        <div className="absolute bottom-0 left-0 p-6 text-white w-full">
          <h2 className="text-2xl font-bold leading-tight shadow-sm drop-shadow-md">{recipe.title}</h2>
          <div className="flex items-center gap-4 mt-2 text-sm font-medium opacity-90">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{recipe.time}</span>
            </div>
            <div className="flex items-center gap-1">
              <Flame className="w-4 h-4" />
              <span>{recipe.difficulty}</span>
            </div>
            {recipe.calories && (
              <div className="px-2 py-0.5 bg-white/20 rounded-full text-xs backdrop-blur-sm">
                {recipe.calories} kcal
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        
        {/* Ingredients Section */}
        <div>
          <h3 className="flex items-center gap-2 font-bold text-gray-800 mb-3 uppercase text-xs tracking-wider">
            <List className="w-4 h-4 text-green-600" />
            Required Ingredients
          </h3>
          <ul className="grid grid-cols-1 gap-2">
            {recipe.ingredients.map((ing, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-gray-700 bg-green-50/50 p-2 rounded">
                <span className="w-1.5 h-1.5 mt-1.5 rounded-full bg-green-400 flex-shrink-0" />
                {ing}
              </li>
            ))}
          </ul>
        </div>

        <hr className="border-gray-100" />

        {/* Instructions Section */}
        <div>
          <h3 className="flex items-center gap-2 font-bold text-gray-800 mb-3 uppercase text-xs tracking-wider">
            <ChefHat className="w-4 h-4 text-green-600" />
            Instructions
          </h3>
          <div className="space-y-6">
            {recipe.instructions.map((step, idx) => (
              <div key={idx} className="flex flex-col gap-2">
                <div className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold mt-0.5">
                    {idx + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 leading-relaxed">{step.text}</p>
                    
                    {/* Visuals Area */}
                    <div className="mt-3">
                      {step.image ? (
                        <div className="rounded-lg overflow-hidden border border-gray-200 shadow-sm max-w-xs">
                          <img src={step.image} alt={`Step ${idx + 1}`} className="w-full h-auto" />
                        </div>
                      ) : (
                        <button
                          onClick={() => onGenerateStepImage && onGenerateStepImage(idx)}
                          disabled={step.isGeneratingImage}
                          className="flex items-center gap-2 text-xs text-orange-600 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
                        >
                          {step.isGeneratingImage ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin" />
                              Generating visual...
                            </>
                          ) : (
                            <>
                              <Camera className="w-3 h-3" />
                              Visualize this step
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="p-4 border-t bg-gray-50 flex items-center justify-center gap-2 text-green-700 font-medium text-sm">
        <CheckCircle2 className="w-4 h-4" />
        <span>Bon Appétit!</span>
      </div>
    </div>
  );
};

export default RecipeCard;