import React, { useEffect } from 'react';
import AuthForm from './AuthForm';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegister: (email: string, pass: string) => Promise<void>;
  onSwitchToLogin: () => void;
  error: string | null;
  loading: boolean;
}

const RegisterModal: React.FC<RegisterModalProps> = ({ isOpen, onClose, onRegister, onSwitchToLogin, error, loading }) => {
    useEffect(() => {
        if (!isOpen) return;
        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        document.body.style.overflow = 'hidden';
        return () => {
            window.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 transition-opacity duration-300 animate-fade-in"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-labelledby="register-modal-title"
    >
      <div 
        className="bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md m-4 text-white transform transition-all duration-300 scale-95 opacity-0 animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8">
            <h2 id="register-modal-title" className="text-2xl font-bold text-center mb-1">Create an Account</h2>
            <p className="text-gray-400 text-center mb-6">Start your journey with Social Bot today.</p>

            <AuthForm
                onSubmit={onRegister}
                buttonText="Sign Up"
                error={error}
                loading={loading}
            />

            <p className="text-center text-sm text-gray-400 mt-6">
                Already have an account?{' '}
                <button onClick={onSwitchToLogin} className="font-semibold text-indigo-400 hover:text-indigo-300">
                    Login
                </button>
            </p>
        </div>
      </div>
      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        @keyframes scale-in { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-scale-in { animation: scale-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default RegisterModal;
