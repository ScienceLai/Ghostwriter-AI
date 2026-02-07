export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface StoryData {
  title: string;
  content: string;
  mood: string;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  GENERATED = 'GENERATED',
  ERROR = 'ERROR'
}
