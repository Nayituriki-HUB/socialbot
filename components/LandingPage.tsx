import React from 'react';

interface LandingPageProps {
  onLoginClick: () => void;
  onRegisterClick: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick, onRegisterClick }) => {
  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans">
      <header className="p-4 z-10">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold tracking-wider">Social Bot</h1>
          <div className="flex items-center gap-4">
            <button onClick={onLoginClick} className="text-sm font-semibold hover:text-indigo-400 transition-colors">Login</button>
            <button onClick={onRegisterClick} className="text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-full transition-colors">Sign Up</button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex items-center justify-center text-center -mt-16">
        <div className="relative px-4">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-pink-600 to-purple-600 rounded-lg blur-xl opacity-25"></div>
            <div className="relative">
                <h2 className="text-4xl sm:text-6xl font-extrabold tracking-tight">
                    Welcome to <span className="text-indigo-400">Social Bot</span>
                </h2>
                <p className="mt-6 max-w-2xl mx-auto text-lg text-gray-300">
                    Your AI partner for insightful conversations on peace, health, security, and more. Generate media, get the latest news, and explore complex topics.
                </p>
                <div className="mt-8 flex justify-center gap-4">
                    <button onClick={onLoginClick} className="px-8 py-3 font-semibold rounded-full bg-gray-800 hover:bg-gray-700 transition-colors">Login</button>
                    <button onClick={onRegisterClick} className="px-8 py-3 font-semibold rounded-full bg-indigo-600 hover:bg-indigo-500 transition-colors">Get Started</button>
                </div>
            </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPage;
