import React, { useState, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { Theme, Message, User } from './types';
import { SYSTEM_INSTRUCTIONS, MEDIA_RESPONSE_SCHEMA } from './constants';
import ThemeSelector from './components/ThemeSelector';
import ChatWindow from './components/ChatWindow';
import MessageInput from './components/MessageInput';
import PricingModal from './components/PricingModal';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
import LandingPage from './components/LandingPage';

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>('Media');
  const [ai, setAi] = useState<GoogleGenAI | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isResponding, setIsResponding] = useState(false);
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);

  // Initial setup: check for existing session and initialize AI
  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }

    if (process.env.API_KEY) {
      const genAI = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      setAi(genAI);
    }
  }, []);

  // Chat initialization effect
  useEffect(() => {
    if (!currentUser || !ai) return;

    const config: { systemInstruction: string; tools?: any[] } = {
      systemInstruction: SYSTEM_INSTRUCTIONS[theme],
    };

    if (theme === 'News' || theme === 'Weather') {
      config.tools = [{ googleSearch: {} }];
    }

    const newChat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: config,
    });

    setChat(newChat);
    setMessages([
      { role: 'model', text: `Hello! I am your AI assistant for ${theme}. How can I help you today?` },
    ]);
  }, [theme, currentUser, ai]);

  // Video polling effect
  useEffect(() => {
    const videoCheckInterval = setInterval(() => {
        messages.forEach((message, index) => {
            if (message.media?.type === 'video' && message.media.status === 'loading' && message.media.operation) {
                ai?.operations.getVideosOperation({ operation: message.media.operation })
                    .then(operation => {
                        if (operation.done) {
                            const videoUrl = operation.response?.generatedVideos?.[0]?.video?.uri;
                            setMessages(prev => prev.map((msg, i) => i === index ? {
                                ...msg,
                                media: {
                                    ...msg.media!,
                                    status: videoUrl ? 'done' : 'error',
                                    data: videoUrl,
                                }
                            } : msg));
                        }
                    }).catch(err => {
                        console.error("Error polling video status:", err);
                         setMessages(prev => prev.map((msg, i) => i === index ? {
                            ...msg,
                            media: { ...msg.media!, status: 'error', data: 'Failed to get video status.' }
                        } : msg));
                    });
            }
        });
    }, 10000); // Poll every 10 seconds

    return () => clearInterval(videoCheckInterval);
  }, [messages, ai]);


  const handleSendMessage = useCallback(async (userInput: string) => {
    if (!chat || !ai || isResponding) return;
    setIsResponding(true);
    
    const userMessage: Message = { role: 'user', text: userInput };
    setMessages(prev => [...prev, userMessage]);

    try {
      if (theme === 'Media') {
        const intentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: userInput,
            config: {
                systemInstruction: SYSTEM_INSTRUCTIONS.Media,
                responseMimeType: "application/json",
                responseSchema: MEDIA_RESPONSE_SCHEMA,
            }
        });
        const { intent, prompt, graphData } = JSON.parse(intentResponse.text);

        const modelMessage: Message = { role: 'model', text: intent === 'chat' ? prompt : `Generating ${intent}...` };
        
        if (intent !== 'chat') {
            modelMessage.media = { type: intent, status: 'loading', data: intent === 'graph' ? graphData : prompt, prompt: userInput };
        }
        setMessages(prev => [...prev, modelMessage]);
        
        const messageIndex = messages.length + 1;

        (async () => {
            let finalMedia;
            try {
                switch (intent) {
                    case 'image':
                        const imgResponse = await ai.models.generateImages({ model: 'imagen-3.0-generate-002', prompt });
                        const base64Image = imgResponse.generatedImages[0].image.imageBytes;
                        finalMedia = { status: 'done', data: `data:image/png;base64,${base64Image}` };
                        break;
                    case 'video':
                        const videoOperation = await ai.models.generateVideos({ model: 'veo-2.0-generate-001', prompt });
                        finalMedia = { status: 'loading', data: null, operation: videoOperation };
                        break;
                    case 'graph':
                    case 'map':
                    case 'pdf':
                         finalMedia = { status: 'done', data: intent === 'graph' ? graphData : prompt };
                        break;
                    case 'chat':
                        return; 
                }
            } catch (mediaError) {
                console.error(`Error generating ${intent}:`, mediaError);
                finalMedia = { status: 'error', data: `Failed to generate ${intent}.` };
            }
            if (finalMedia) {
                setMessages(prev => prev.map((msg, i) => i === messageIndex ? {
                    ...msg,
                    text: finalMedia.status === 'done' ? (prompt || `Here is your ${intent}.`) : msg.text,
                    media: { ...msg.media!, ...finalMedia }
                } : msg));
            }
        })();

      } else {
        const useStreaming = theme !== 'News' && theme !== 'Weather';
        if (useStreaming) {
            setMessages(prev => [...prev, { role: 'model', text: '' }]);
            const stream = await chat.sendMessageStream({ message: userInput });
            let fullResponse = '';
            for await (const chunk of stream) {
                fullResponse += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1] = { ...newMessages[newMessages.length - 1], text: fullResponse };
                    return newMessages;
                });
            }
        } else {
            const response = await chat.sendMessage({ message: userInput });
            const modelMessage: Message = {
                role: 'model', text: response.text,
                grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks,
            };
            setMessages(prev => [...prev, modelMessage]);
        }
      }
    } catch (error) {
        console.error("Error sending message:", error);
        const errorMessage = 'An error occurred. Please try again.';
        setMessages(prev => [...prev, { role: 'model', text: errorMessage }]);
    } finally {
        setIsResponding(false);
    }
  }, [chat, ai, isResponding, theme, messages.length]);

  const handleThemeChange = (newTheme: Theme) => {
    if (newTheme !== theme) setTheme(newTheme);
  };

  const handleLogin = async (email: string, pass: string) => {
    setAuthLoading(true);
    setAuthError(null);
    // Simulate API call
    await new Promise(res => setTimeout(res, 500));
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find((u: any) => u.email === email);
    if (user) {
        const loggedInUser = { email };
        localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
        setCurrentUser(loggedInUser);
        setIsLoginModalOpen(false);
    } else {
        setAuthError('Invalid credentials. Please try again.');
    }
    setAuthLoading(false);
  };

  const handleRegister = async (email: string, pass: string) => {
    setAuthLoading(true);
    setAuthError(null);
    await new Promise(res => setTimeout(res, 500));
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.some((u: any) => u.email === email)) {
        setAuthError('An account with this email already exists.');
    } else {
        const newUser = { email, pass }; // In a real app, hash the password
        localStorage.setItem('users', JSON.stringify([...users, newUser]));
        const loggedInUser = { email };
        localStorage.setItem('currentUser', JSON.stringify(loggedInUser));
        setCurrentUser(loggedInUser);
        setIsRegisterModalOpen(false);
    }
    setAuthLoading(false);
  };
  
  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    setCurrentUser(null);
    setMessages([]);
    setChat(null);
  };

  if (!currentUser) {
      return (
          <>
              <LandingPage 
                  onLoginClick={() => { setIsLoginModalOpen(true); setAuthError(null); }} 
                  onRegisterClick={() => { setIsRegisterModalOpen(true); setAuthError(null); }} 
              />
              <LoginModal 
                  isOpen={isLoginModalOpen} 
                  onClose={() => setIsLoginModalOpen(false)}
                  onLogin={handleLogin}
                  onSwitchToRegister={() => { setIsLoginModalOpen(false); setIsRegisterModalOpen(true); setAuthError(null); }}
                  error={authError}
                  loading={authLoading}
              />
              <RegisterModal
                  isOpen={isRegisterModalOpen}
                  onClose={() => setIsRegisterModalOpen(false)}
                  onRegister={handleRegister}
                  onSwitchToLogin={() => { setIsRegisterModalOpen(false); setIsLoginModalOpen(true); setAuthError(null); }}
                  error={authError}
                  loading={authLoading}
              />
          </>
      );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white font-sans antialiased">
      <header className="bg-gray-800/50 backdrop-blur-sm p-4 border-b border-gray-700 shadow-lg z-10">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <h1 className="text-xl font-bold tracking-wider flex-shrink-0">Social Bot</h1>
          <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400 hidden sm:block">{currentUser.email}</span>
              <button
                onClick={() => setIsPricingModalOpen(true)}
                className="flex items-center gap-1.5 text-sm font-semibold text-yellow-300 bg-yellow-900/50 hover:bg-yellow-900/80 px-3 py-1.5 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-yellow-500"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                <span>Go Pro</span>
              </button>
              <button onClick={handleLogout} className="text-sm font-semibold text-gray-300 hover:text-white transition-colors">Logout</button>
          </div>
        </div>
        <div className="max-w-4xl mx-auto pt-4">
             <ThemeSelector selectedTheme={theme} onSelectTheme={handleThemeChange} />
        </div>
      </header>
      
      <main className="flex-1 flex flex-col p-4 overflow-hidden">
        <div className="w-full max-w-4xl mx-auto flex-1 flex flex-col bg-gray-800 rounded-2xl shadow-2xl overflow-hidden">
          <ChatWindow messages={messages} isResponding={isResponding} />
          <MessageInput onSendMessage={handleSendMessage} disabled={isResponding} />
        </div>
      </main>

      {isPricingModalOpen && <PricingModal onClose={() => setIsPricingModalOpen(false)} />}
    </div>
  );
};

export default App;
