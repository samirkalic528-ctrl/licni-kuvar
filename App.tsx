import React, { useState, useCallback } from 'react';
import { Upload, AlertCircle } from 'lucide-react';
import { Ingredient, ChatMessage, Recipe } from './types';
import { geminiService } from './services/geminiService';
import IngredientsPane from './components/ReceiptPane';
import ChatInterface from './components/ChatInterface';
import RecipeCard from './components/SummaryPane';
import SubscriptionModal from './components/SubscriptionModal';

const MAX_FREE_INTERACTIONS = 3;

// Custom SVG component for the Arigo Logo Icon
const ArigoIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 1523 1270" 
    className={className} 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M842.5 0.5H562L438 241L644 348.5L842.5 0.5Z" fill="#423C3C" stroke="black"/>
    <path d="M414 275.5L22 1015.5L375.5 817L510.5 561.5V328.5L414 275.5Z" fill="#423C3C"/>
    <path d="M510.5 860.5V784L75 1030H401L510.5 860.5Z" fill="#423C3C"/>
    <path d="M1142.5 523.5L574 848H909.5L1020.5 1030H1348.5L955 807.5L1197.5 629L1142.5 523.5Z" fill="#423C3C"/>
    <path d="M1398 1015.5L1033.5 807.5L1219 669L1398 1015.5Z" fill="#423C3C"/>
    <path d="M997 549L1119 476L889.5 22.5L749 263L856.5 476L997 549Z" fill="#423C3C"/>
    <path d="M844 4L645.5 348.5L439.5 233.5L558 4L835 0.5M22 1015.5L414 275.5L510.5 328.5V561.5L375.5 817L22 1015.5ZM510.5 784V860.5L401 1030H75L510.5 784ZM574 848L1142.5 523.5L1197.5 629L955 807.5L1348.5 1030H1020.5L909.5 848H574ZM1033.5 807.5L1398 1015.5L1219 669L1033.5 807.5ZM1119 476L997 549L856.5 476L749 263L889.5 22.5L1119 476Z" stroke="black"/>
    <g filter="url(#filter0_d_2_52)">
      <path d="M873.528 549.948C892.049 560.289 901.309 565.459 904.054 572.467C905.968 577.354 905.983 582.781 904.096 587.678C901.389 594.701 892.157 599.921 873.693 610.363L622.657 752.326C604.831 762.407 595.918 767.447 588.623 766.253C583.531 765.42 578.924 762.741 575.681 758.727C571.035 752.978 571.007 742.738 570.951 722.259L570.18 439.705C570.125 419.226 570.097 408.986 574.711 403.211C577.932 399.18 582.524 396.476 587.612 395.615C594.9 394.381 603.841 399.373 621.722 409.357L873.528 549.948Z" fill="#FA7002"/>
    </g>
    <defs>
      <filter id="filter0_d_2_52" x="566.169" y="395.431" width="343.331" height="378.995" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feFlood floodOpacity="0" result="BackgroundImageFix"/>
        <feColorMatrix in="SourceAlpha" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0" result="hardAlpha"/>
        <feOffset dy="4"/>
        <feGaussianBlur stdDeviation="2"/>
        <feComposite in2="hardAlpha" operator="out"/>
        <feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"/>
        <feBlend mode="normal" in2="BackgroundImageFix" result="effect1_dropShadow_2_52"/>
        <feBlend mode="normal" in="SourceGraphic" in2="effect1_dropShadow_2_52" result="shape"/>
      </filter>
    </defs>
  </svg>
);

const App: React.FC = () => {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [currentRecipe, setCurrentRecipe] = useState<Recipe | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessingChat, setIsProcessingChat] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Subscription / Trial State
  const [interactionCount, setInteractionCount] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

  const checkUsageLimit = useCallback(() => {
    if (isPremium) return true;
    
    if (interactionCount >= MAX_FREE_INTERACTIONS) {
      setShowSubscriptionModal(true);
      return false;
    }
    
    setInteractionCount(prev => prev + 1);
    return true;
  }, [isPremium, interactionCount]);

  const handleSubscribe = () => {
    setIsPremium(true);
    setShowSubscriptionModal(false);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!checkUsageLimit()) {
      // Clear the file input so user can try again after subscribing
      event.target.value = '';
      return;
    }

    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setIsAnalyzing(true);
    setIngredients([]);
    setCurrentRecipe(null);
    setMessages([]);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const base64Content = base64String.split(',')[1];
        const mimeType = file.type;

        try {
          const detectedIngredients = await geminiService.analyzeFridgeImage(base64Content, mimeType);
          setIngredients(detectedIngredients);
          
          setMessages([{
            id: 'init-1',
            role: 'model',
            text: `Analizirao sam tvoj frižider! Vidim ${detectedIngredients.length} namirnica, uključujući ${detectedIngredients.slice(0,3).map(i => i.name).join(', ')}.\n\nŠta želiš da spremim danas?`,
            timestamp: new Date()
          }]);
        } catch (err) {
          setError("Failed to identify food. Please try a clearer image.");
          console.error(err);
        } finally {
          setIsAnalyzing(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      setError("Error reading file.");
      setIsAnalyzing(false);
    }
  };

  const handleAddIngredient = (name: string, category: string) => {
    const newItem: Ingredient = {
      id: Date.now().toString(),
      name: name,
      category: category as any || 'other',
      quantity: '1'
    };
    setIngredients(prev => [newItem, ...prev]);
  };

  const handleSendMessage = useCallback(async (text: string) => {
    if (ingredients.length === 0) return;
    
    // We check usage limit before sending message
    if (!checkUsageLimit()) return;

    const newUserMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setIsProcessingChat(true);

    try {
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      
      const response = await geminiService.chatWithChef(
        ingredients,
        history,
        text
      );

      // Add new ingredients if the user mentioned them
      if (response.detectedIngredients && response.detectedIngredients.length > 0) {
         setIngredients(prev => [...prev, ...response.detectedIngredients!]);
      }

      // Set the recipe if one was suggested
      if (response.suggestedRecipe) {
        setCurrentRecipe(response.suggestedRecipe);
      }

      const newBotMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.responseText,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, newBotMsg]);

    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: "Sorry, I had trouble finding a recipe. Let's try again.",
        timestamp: new Date()
      }]);
    } finally {
      setIsProcessingChat(false);
    }
  }, [ingredients, messages, checkUsageLimit]);

  const handleGenerateStepImage = async (stepIndex: number) => {
    if (!currentRecipe) return;
    
    // Check usage before generating image
    if (!checkUsageLimit()) return;

    // Set loading state for this step
    const updatedRecipe = { ...currentRecipe };
    updatedRecipe.instructions[stepIndex].isGeneratingImage = true;
    setCurrentRecipe(updatedRecipe);

    try {
      const stepText = currentRecipe.instructions[stepIndex].text;
      const prompt = `Cooking step: ${stepText}. Photorealistic, clear focus on the action or result.`;
      
      // Determine if there is a previous image to use as context for continuity
      let previousImage: string | undefined = undefined;
      // We look at the immediately preceding step. 
      if (stepIndex > 0) {
        const prevStep = currentRecipe.instructions[stepIndex - 1];
        if (prevStep.image) {
          previousImage = prevStep.image;
        }
      }

      const imageBase64 = await geminiService.generateImage(prompt, previousImage);
      
      setCurrentRecipe(prev => {
        if (!prev) return null;
        const newRecipe = { ...prev };
        newRecipe.instructions[stepIndex].isGeneratingImage = false;
        if (imageBase64) {
          newRecipe.instructions[stepIndex].image = imageBase64;
        }
        return newRecipe;
      });

    } catch (error) {
      console.error("Error generating step image:", error);
      setCurrentRecipe(prev => {
        if (!prev) return null;
        const newRecipe = { ...prev };
        newRecipe.instructions[stepIndex].isGeneratingImage = false;
        return newRecipe;
      });
    }
  };

  return (
    <div className="min-h-screen bg-orange-50/50 text-gray-900 font-sans">
      <SubscriptionModal 
        isOpen={showSubscriptionModal} 
        onSubscribe={handleSubscribe} 
      />

      {/* Navbar */}
      <nav className="bg-white border-b border-orange-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-6">
              {/* Logo Area */}
              <div className="flex items-center justify-center w-10 h-10 bg-orange-50 rounded-xl shadow-sm border border-orange-100 overflow-hidden">
                 <ArigoIcon className="w-full h-full" />
              </div>
              
              <div className="h-6 w-px bg-gray-200 hidden sm:block"></div>
              
              <span className="font-semibold text-lg text-gray-700 hidden sm:block">Lični Kuvar</span>

              {!isPremium && (
                <span className="hidden sm:inline-block ml-2 text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md border border-gray-200">
                  Trial: {interactionCount}/{MAX_FREE_INTERACTIONS}
                </span>
              )}
              {isPremium && (
                <span className="hidden sm:inline-block ml-2 text-xs font-semibold bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-md border border-yellow-200">
                  Premium Active
                </span>
              )}
            </div>
            
            <div className="flex items-center">
              <label className="cursor-pointer bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 shadow-sm">
                <Upload className="w-4 h-4" />
                <span>Upload Fridge Photo</span>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  onChange={handleFileUpload}
                  disabled={isAnalyzing}
                />
              </label>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 h-[calc(100vh-4rem)]">
        {error && (
          <div className="mb-4 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200 flex items-center gap-3">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full pb-6">
          
          {/* Left Pane: Ingredients (Col Span 3) */}
          <div className="lg:col-span-3 h-[50vh] lg:h-full">
            <IngredientsPane 
              ingredients={ingredients} 
              loading={isAnalyzing}
              onAddIngredient={handleAddIngredient}
            />
          </div>

          {/* Middle Pane: Chat Interface (Col Span 4) */}
          <div className="lg:col-span-4 h-[50vh] lg:h-full">
            <ChatInterface 
              messages={messages} 
              onSendMessage={handleSendMessage}
              isProcessing={isProcessingChat}
              disabled={ingredients.length === 0}
            />
          </div>

          {/* Right Pane: Recipe Details (Col Span 5) */}
          <div className="lg:col-span-5 h-[60vh] lg:h-full">
            <RecipeCard 
               recipe={currentRecipe} 
               onGenerateStepImage={handleGenerateStepImage}
            />
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;