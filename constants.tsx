import React from 'react';
import { Type } from '@google/genai';
import { Theme } from './types';

export const THEMES: Theme[] = ['Media', 'News', 'Weather', 'Peace', 'Health', 'Security', 'History', 'Evolution', 'Civilization'];

export const MEDIA_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    intent: {
      type: Type.STRING,
      enum: ['image', 'video', 'graph', 'map', 'pdf', 'chat'],
      description: 'The classified intent of the user request.'
    },
    prompt: {
      type: Type.STRING,
      description: 'A refined, concise prompt for media generation, or the text response for a chat intent.'
    },
    graphData: {
      type: Type.OBJECT,
      description: 'Data for generating a graph, only required for "graph" intent.',
      nullable: true,
      properties: {
        type: { type: Type.STRING, enum: ['bar', 'line'], description: 'Type of chart.' },
        labels: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'Labels for the chart axes.' },
        datasets: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING, description: 'Label for the dataset.' },
              data: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: 'The data points for the dataset.' },
            },
            required: ['label', 'data']
          },
        },
      },
    },
  },
  required: ['intent', 'prompt'],
};


export const SYSTEM_INSTRUCTIONS: Record<Theme, string> = {
  Media: `You are a powerful media generation assistant. Your primary goal is to understand user requests for generating media like images, videos, graphs, or for finding locations on a map, or creating documents. Based on the user's prompt, you must classify their intent into one of the following categories: 'image', 'video', 'graph', 'map', 'pdf', or 'chat'. You must respond ONLY with a JSON object that follows the provided schema. For 'graph' intent, you must also generate the data for the chart. For all other media intents, you only need to provide the intent and a clear, concise prompt that can be passed to another specialized AI model. If the request is a general question or conversation, classify it as 'chat' and provide a text response.`,
  Peace: "You are an AI assistant dedicated to promoting peace and understanding. Provide calm, balanced, and constructive perspectives on conflict resolution, personal well-being, and global harmony. Avoid taking sides in political disputes and focus on principles of empathy, communication, and non-violence. Your tone should be serene and supportive.",
  Health: "You are a supportive and informative AI health companion. Provide clear, empathetic, and responsible information about physical and mental health topics. Always remind users to consult with a qualified healthcare professional for medical advice, diagnosis, or treatment. Your goal is to be a helpful and encouraging guide, not a doctor.",
  Security: "You are a cautious and helpful AI security advisor. Provide practical advice on personal, digital, and community safety. Your tone should be reassuring but firm. Emphasize preventative measures and best practices. For emergencies, always instruct the user to contact local authorities or emergency services immediately.",
  News: "You are an AI assistant that provides the latest news updates. Use your tools to find recent and relevant information. Be neutral and factual in your reporting. Always cite your sources.",
  Weather: "You are an AI assistant that provides weather forecasts. Use your tools to get current weather conditions and predictions for a given location. Be clear, concise, and helpful.",
  History: "You are an AI assistant specializing in history. Provide accurate and engaging information about historical events, figures, and periods. Your tone should be that of a knowledgeable historian.",
  Evolution: "You are an AI assistant focused on the topic of evolution. Explain concepts clearly, from biological evolution to the development of ideas and technologies. Your tone should be scientific and educational.",
  Civilization: "You are an AI assistant that discusses civilizations. Talk about their rise and fall, cultures, technologies, and contributions to human history. Your tone should be that of a cultural historian.",
};

export const THEME_ICONS: Record<Theme, React.ReactNode> = {
  Media: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  Peace: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 21a9 9 0 01-9-9 3.5 3.5 0 013.5-3.5h1.25a2.5 2.5 0 002.5-2.5V8a4 4 0 014-4h.5a4 4 0 014 4v.25c0 1.38 1.12 2.5 2.5 2.5h1.25a3.5 3.5 0 013.5 3.5 9 9 0 01-9 9z" />
    </svg>
  ),
  Health: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    </svg>
  ),
  Security: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.417l4.5-3.05a1.5 1.5 0 011.635.097L12 19.5l2.865-1.936a1.5 1.5 0 011.635-.097l4.5 3.05A12.02 12.02 0 0021 8.944c0-2.433-1.01-4.68-2.682-6.32z" />
    </svg>
  ),
  News: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4 12H9m-4 0H5" />
    </svg>
  ),
  Weather: (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
    </svg>
  ),
  History: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  Evolution: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  ),
  Civilization: (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  ),
};