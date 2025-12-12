import React, { useState } from 'react';
import { Mail, User, Gift, CheckCircle, Lock } from 'lucide-react';

interface SubscriptionModalProps {
  isOpen: boolean;
  onSubscribe: () => void;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onSubscribe }) => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call to send code
    setTimeout(() => {
      setIsSubmitting(false);
      setSuccess(true);
      
      // Auto unlock after showing success message briefly
      setTimeout(() => {
        onSubscribe();
      }, 2000);
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-100 transform transition-all scale-100">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-500 to-red-600 p-6 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-white/10 rotate-12 transform scale-150 origin-bottom-left" />
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="bg-white/20 p-3 rounded-full mb-3 backdrop-blur-md">
              {success ? <CheckCircle className="w-8 h-8" /> : <Lock className="w-8 h-8" />}
            </div>
            <h2 className="text-2xl font-bold mb-1">
              {success ? "Code Sent!" : "Free Trial Limit Reached"}
            </h2>
            <p className="text-orange-50 text-sm opacity-90">
              {success ? "Check your email for your free month." : "You've enjoyed your preview actions."}
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {success ? (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">Unlocking full access for you now...</p>
              <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : (
            <>
              <div className="mb-6 bg-orange-50 p-4 rounded-xl border border-orange-100 flex gap-3">
                <Gift className="w-6 h-6 text-orange-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-gray-700">
                  <span className="font-semibold block mb-1 text-gray-900">Get 1 Month Free!</span>
                  Enter your details below to receive a promo code for 30 days of unlimited AI Chef access.
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 ml-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700 ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 bg-gray-900 hover:bg-gray-800 text-white font-bold py-3 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:transform-none flex justify-center items-center gap-2"
                >
                  {isSubmitting ? 'Sending...' : 'Get My Free Code'}
                </button>
              </form>
              <p className="text-xs text-center text-gray-400 mt-4">
                No credit card required for the free trial.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionModal;