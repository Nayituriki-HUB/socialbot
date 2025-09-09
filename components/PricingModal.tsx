import React, { useEffect, useState } from 'react';
import PaymentForm from './PaymentForm';

interface PricingModalProps {
  onClose: () => void;
}

const PricingModal: React.FC<PricingModalProps> = ({ onClose }) => {
    const [view, setView] = useState<'pricing' | 'payment' | 'success'>('pricing');
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleEsc);
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = 'unset';
        };
    }, [onClose]);

    const handlePaymentSubmit = async () => {
        setIsProcessing(true);
        // Simulate an API call for payment processing
        await new Promise(resolve => setTimeout(resolve, 2000));
        setIsProcessing(false);
        setView('success');
    };

    const getTitle = () => {
        switch (view) {
            case 'payment':
                return 'Complete Your Purchase';
            case 'success':
                return 'Payment Successful!';
            case 'pricing':
            default:
                return 'Choose Your Plan';
        }
    };

  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pricing-modal-title"
    >
      <div 
        className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl m-4 text-white transform transition-all duration-300 scale-95 opacity-0 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-700">
          <h2 id="pricing-modal-title" className="text-2xl font-bold">{getTitle()}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors" aria-label="Close">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-8">
            {view === 'pricing' && (
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Basic Plan */}
                    <div className="bg-gray-900/50 p-6 rounded-lg border border-gray-700 flex flex-col">
                        <h3 className="text-xl font-semibold">Basic</h3>
                        <p className="mt-2 text-4xl font-bold">Free</p>
                        <p className="mt-2 text-gray-400">Your current plan.</p>
                        <ul className="mt-6 space-y-3 text-gray-300 flex-grow">
                            <li className="flex items-center gap-3"><CheckIcon /> Standard AI models</li>
                            <li className="flex items-center gap-3"><CheckIcon /> Limited media generations</li>
                            <li className="flex items-center gap-3"><CheckIcon /> Community support</li>
                        </ul>
                        <button disabled className="mt-8 w-full py-3 px-6 rounded-lg bg-gray-600 text-gray-400 font-semibold cursor-not-allowed">
                            Current Plan
                        </button>
                    </div>

                    {/* Pro Plan */}
                    <div className="bg-indigo-900/30 p-6 rounded-lg border-2 border-indigo-500 relative flex flex-col">
                        <span className="absolute top-0 right-6 -translate-y-1/2 bg-indigo-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                            Most Popular
                        </span>
                        <h3 className="text-xl font-semibold text-indigo-300">Pro</h3>
                        <p className="mt-2 text-4xl font-bold">$900<span className="text-lg font-medium text-gray-400">/month</span></p>
                        <p className="mt-2 text-gray-300">Billed monthly. <span className="font-semibold text-white">7-day free trial.</span></p>
                        <ul className="mt-6 space-y-3 text-gray-300 flex-grow">
                            <li className="flex items-center gap-3"><CheckIcon /> Advanced AI models (Imagen 3, Veo 2)</li>
                            <li className="flex items-center gap-3"><CheckIcon /> Unlimited media generations</li>
                            <li className="flex items-center gap-3"><CheckIcon /> Faster response times & priority queue</li>
                            <li className="flex items-center gap-3"><CheckIcon /> Priority support</li>
                        </ul>
                        <button 
                            onClick={() => setView('payment')}
                            className="mt-8 w-full py-3 px-6 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500"
                        >
                            Start 7-day trial
                        </button>
                    </div>
                </div>
            )}

            {view === 'payment' && (
                <PaymentForm 
                    onBack={() => setView('pricing')} 
                    onSubmit={handlePaymentSubmit}
                    isProcessing={isProcessing}
                />
            )}

            {view === 'success' && (
                <div className="text-center py-8">
                    <div className="w-16 h-16 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold mt-6">Welcome to Pro!</h3>
                    <p className="text-gray-400 mt-2 max-w-md mx-auto">You've successfully upgraded. You now have access to all premium features, including advanced models and unlimited media generations.</p>
                    <button 
                        onClick={onClose} 
                        className="mt-8 py-3 px-8 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500"
                    >
                        Start Creating
                    </button>
                </div>
            )}
        </div>
      </div>
      <style>{`
        @keyframes scale-in {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
        }
        .animate-scale-in {
            animation: scale-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-400 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
    </svg>
);


export default PricingModal;
