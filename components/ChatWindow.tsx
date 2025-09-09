import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import MediaRenderer from './MediaRenderer';

interface ChatWindowProps {
  messages: Message[];
  isResponding: boolean;
}

const TypingIndicator: React.FC = () => (
    <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-indigo-300 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
        <div className="w-2 h-2 bg-indigo-300 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
        <div className="w-2 h-2 bg-indigo-300 rounded-full animate-pulse"></div>
    </div>
);

const SourceLink: React.FC<{uri: string, title: string}> = ({ uri, title }) => (
    <li className="text-xs">
        <a
          href={uri}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-indigo-300 hover:text-indigo-200 transition-colors"
          title={title}
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
            <span className="truncate">{title || new URL(uri).hostname}</span>
        </a>
    </li>
)

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isResponding }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, messages.length]);

  const isWaitingForNonStreamingResponse = isResponding && messages[messages.length - 1]?.role === 'user';
  
  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      {messages.map((msg, index) => (
        <div key={index} className={`flex items-end gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
          {msg.role === 'model' && (
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex-shrink-0 self-start mt-1"></div>
          )}
          <div 
            className={`
              max-w-lg p-4 rounded-2xl text-white break-words
              ${msg.role === 'user' 
                ? 'bg-indigo-600 rounded-br-none' 
                : 'bg-gray-700 rounded-bl-none'
              }
            `}
          >
            <div className="prose prose-invert prose-sm" style={{ whiteSpace: 'pre-wrap' }}>
                {msg.role === 'model' && msg.text === '' && isResponding ? <TypingIndicator /> : msg.text}
            </div>

            {msg.media && <MediaRenderer media={msg.media} />}

            {msg.grounding && msg.grounding.length > 0 && (
                <div className="mt-4 pt-3 border-t border-gray-600">
                    <h4 className="text-xs font-semibold text-gray-400 mb-2">Sources:</h4>
                    <ul className="space-y-1.5">
                    {msg.grounding
                        .filter((chunk: any) => chunk.web)
                        .map((chunk: any, i: number) => (
                            <SourceLink key={i} uri={chunk.web.uri} title={chunk.web.title} />
                        ))
                    }
                    </ul>
                </div>
            )}
          </div>
        </div>
      ))}

      {isWaitingForNonStreamingResponse && (
        <div className="flex items-end gap-3 justify-start">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex-shrink-0"></div>
            <div className="max-w-lg p-4 rounded-2xl bg-gray-700 rounded-bl-none">
              <TypingIndicator />
            </div>
        </div>
      )}
      <div ref={scrollRef} />
    </div>
  );
};

export default ChatWindow;