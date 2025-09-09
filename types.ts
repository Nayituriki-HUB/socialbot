export type Theme = 'Peace' | 'Health' | 'Security' | 'News' | 'Weather' | 'History' | 'Evolution' | 'Civilization' | 'Media';

export interface User {
  email: string;
}

export interface MediaContent {
  type: 'image' | 'video' | 'graph' | 'map' | 'pdf';
  status: 'loading' | 'done' | 'error';
  data: any; // URL for image/video, chart data for graph, query for map, markdown for pdf
  prompt?: string;
  operation?: any; // For video polling
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  grounding?: any[];
  media?: MediaContent;
}
