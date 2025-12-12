import React, { useState } from 'react';
import { Ingredient } from '../types';
import { Refrigerator, Leaf, Beef, Milk, Coffee, Box, HelpCircle, Plus } from 'lucide-react';

interface IngredientsPaneProps {
  ingredients: Ingredient[];
  loading: boolean;
  onAddIngredient?: (name: string, category: string) => void;
}

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'produce': return <Leaf className="w-4 h-4 text-green-500" />;
    case 'meat': return <Beef className="w-4 h-4 text-red-500" />;
    case 'dairy': return <Milk className="w-4 h-4 text-blue-500" />;
    case 'beverage': return <Coffee className="w-4 h-4 text-amber-600" />;
    case 'pantry': return <Box className="w-4 h-4 text-orange-500" />;
    default: return <HelpCircle className="w-4 h-4 text-gray-400" />;
  }
};

const IngredientsPane: React.FC<IngredientsPaneProps> = ({ ingredients, loading, onAddIngredient }) => {
  const [newItemName, setNewItemName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (newItemName.trim() && onAddIngredient) {
      onAddIngredient(newItemName, 'other');
      setNewItemName('');
      setIsAdding(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 bg-orange-50 rounded-xl border border-dashed border-orange-300 animate-pulse">
        <Refrigerator className="w-12 h-12 text-orange-300 mb-4" />
        <p className="text-orange-600 font-medium">Scanning your fridge...</p>
        <p className="text-xs text-orange-400 mt-2">Identifying vegetables, jars, and leftovers</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-4 border-b bg-orange-50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Refrigerator className="w-5 h-5 text-orange-600" />
          <h2 className="font-semibold text-gray-800">Ingredients</h2>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="p-1 hover:bg-orange-200 rounded text-orange-700 transition-colors"
            title="Add item manually"
          >
            <Plus className="w-4 h-4" />
          </button>
          <span className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded-full">
            {ingredients.length}
          </span>
        </div>
      </div>

      {isAdding && (
        <div className="p-3 bg-gray-50 border-b border-gray-100">
          <form onSubmit={handleAddItem} className="flex gap-2">
            <input 
              type="text" 
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="Add item (e.g., Bread)"
              className="flex-1 text-sm px-3 py-1.5 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-orange-500"
              autoFocus
            />
            <button 
              type="submit"
              className="px-3 py-1.5 bg-orange-600 text-white text-xs font-bold rounded-md hover:bg-orange-700"
            >
              Add
            </button>
          </form>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-2">
        {ingredients.length === 0 ? (
           <div className="flex flex-col items-center justify-center h-48 text-center">
             <div className="bg-gray-100 p-3 rounded-full mb-3">
               <Refrigerator className="w-6 h-6 text-gray-400" />
             </div>
             <p className="text-gray-500 text-sm">Your virtual fridge is empty.</p>
             <p className="text-xs text-gray-400 mt-1">Upload a photo to begin.</p>
           </div>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {ingredients.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:bg-white hover:shadow-sm transition-all">
                <div className="flex items-center gap-3">
                  <div className="bg-white p-2 rounded-full border border-gray-100">
                    {getCategoryIcon(item.category)}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-800 text-sm">{item.name}</h3>
                    <p className="text-xs text-gray-500 capitalize">{item.category}</p>
                  </div>
                </div>
                {item.quantity && (
                   <span className="text-xs font-mono text-gray-500 bg-gray-200 px-2 py-1 rounded">
                     {item.quantity}
                   </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Idea Market Integration */}
      <div className="p-4 border-t bg-white">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 border border-red-100 text-center shadow-inner">
          <p className="text-xs text-gray-500 mb-2 font-medium uppercase tracking-wider">Need more ingredients?</p>
          <a 
            href="https://online.idea.rs/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center justify-center w-full bg-white hover:bg-red-50 border-2 border-red-100 hover:border-red-200 rounded-lg py-4 transition-all shadow-sm group"
          >
            <img 
              src="https://online.idea.rs/themes/idea/images/header/logo.png" 
              alt="Idea Online Prodavnica" 
              className="h-12 object-contain group-hover:scale-105 transition-transform" 
            />
          </a>
        </div>
      </div>
    </div>
  );
};

export default IngredientsPane;