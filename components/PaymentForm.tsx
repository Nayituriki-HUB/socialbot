import React, { useState } from 'react';

interface PaymentFormProps {
  onBack: () => void;
  onSubmit: () => Promise<void>;
  isProcessing: boolean;
}

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
    <div>
        <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
        <input
            id={id}
            {...props}
            className="w-full p-3 bg-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
    </div>
);


const PaymentForm: React.FC<PaymentFormProps> = ({ onBack, onSubmit, isProcessing }) => {
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 16);
    const formattedValue = value.replace(/(\d{4})/g, '$1 ').trim();
    setCardNumber(formattedValue);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 4);
    let formattedValue = value;
    if (value.length > 2) {
      formattedValue = `${value.slice(0, 2)} / ${value.slice(2)}`;
    }
    setExpiry(formattedValue);
  };
  
  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setCvc(e.target.value.replace(/\D/g, '').slice(0, 4));
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isProcessing && cardName && cardNumber.length === 19 && expiry.length === 7 && cvc.length >= 3) {
      onSubmit();
    }
  };

  const isFormValid = cardName.trim() !== '' && cardNumber.length === 19 && expiry.length === 7 && cvc.length >= 3;

  return (
    <div className="max-w-lg mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
            <InputField 
                label="Cardholder Name"
                id="cardName"
                type="text"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                placeholder="John Doe"
                required
            />
            <InputField
                label="Card Number"
                id="cardNumber"
                type="text"
                value={cardNumber}
                onChange={handleCardNumberChange}
                placeholder="0000 0000 0000 0000"
                required
            />
            <div className="flex gap-4">
                <div className="w-1/2">
                    <InputField
                        label="Expiry Date"
                        id="expiry"
                        type="text"
                        value={expiry}
                        onChange={handleExpiryChange}
                        placeholder="MM / YY"
                        required
                    />
                </div>
                <div className="w-1/2">
                    <InputField
                        label="CVC / CVV"
                        id="cvc"
                        type="password"
                        value={cvc}
                        onChange={handleCvcChange}
                        placeholder="&bull;&bull;&bull;"
                        required
                    />
                </div>
            </div>
            <div className="pt-4 flex flex-col-reverse sm:flex-row gap-4">
                <button 
                    type="button" 
                    onClick={onBack} 
                    disabled={isProcessing} 
                    className="w-full py-3 px-6 rounded-lg bg-gray-700 hover:bg-gray-600 text-white font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-gray-500 disabled:opacity-50"
                >
                    Back
                </button>
                 <button 
                    type="submit" 
                    disabled={isProcessing || !isFormValid} 
                    className="w-full py-3 px-6 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:bg-gray-600 disabled:cursor-not-allowed flex items-center justify-center"
                >
                    {isProcessing && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                    {isProcessing ? 'Processing...' : 'Pay $900'}
                </button>
            </div>
        </form>
    </div>
  );
};

export default PaymentForm;
