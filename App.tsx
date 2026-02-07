import React, { useState } from 'react';
import { ImageUpload } from './components/ImageUpload';
import { StoryDisplay } from './components/StoryDisplay';
import { ChatInterface } from './components/ChatInterface';
import { AppState, StoryData } from './types';
import { generateStoryFromImage, createChatSession } from './services/geminiService';
import { Chat } from '@google/genai';

function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [story, setStory] = useState<StoryData | null>(null);
  const [chatSession, setChatSession] = useState<Chat | null>(null);

  const handleImageSelected = async (base64: string, mimeType: string) => {
    setAppState(AppState.ANALYZING);
    setCurrentImage(`data:${mimeType};base64,${base64}`);
    setStory(null);
    setChatSession(null);

    try {
      // 1. Generate Story
      const storyData = await generateStoryFromImage(base64, mimeType);
      setStory(storyData);
      
      // 2. Initialize Chat with context
      const newChat = createChatSession(base64, mimeType, storyData);
      setChatSession(newChat);

      setAppState(AppState.GENERATED);
    } catch (error) {
      console.error(error);
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.IDLE);
    setCurrentImage(null);
    setStory(null);
    setChatSession(null);
  };

  return (
    <div className="min-h-screen bg-midnight text-slate-200 pb-20 selection:bg-indigo-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-serif font-bold text-xl shadow-lg shadow-indigo-500/20">
              G
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-slate-200 tracking-tight">
              Ghostwriter AI
            </h1>
          </div>
          {appState !== AppState.IDLE && (
            <button 
              onClick={handleReset}
              className="text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              New Story
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {appState === AppState.IDLE && (
          <div className="max-w-2xl mx-auto mt-12 text-center space-y-8 animate-fade-in-up">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-serif font-medium text-slate-100">
                Turn memories into myth.
              </h2>
              <p className="text-lg text-slate-400">
                Upload a photo to let our AI analyze the mood and ghostwrite a unique story opening, complete with professional narration.
              </p>
            </div>
            <div className="p-1">
              <ImageUpload onImageSelected={handleImageSelected} isLoading={false} />
            </div>
          </div>
        )}

        {appState === AppState.ANALYZING && (
          <div className="flex flex-col items-center justify-center h-[60vh] space-y-8 animate-pulse">
            <div className="relative w-32 h-32">
              <div className="absolute inset-0 bg-indigo-500/20 rounded-full animate-ping"></div>
              <div className="relative z-10 w-full h-full bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 text-indigo-400 animate-spin-slow">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                </svg>
              </div>
            </div>
            <p className="text-xl font-medium text-indigo-200">Consulting the Muses...</p>
          </div>
        )}

        {(appState === AppState.GENERATED || appState === AppState.ERROR) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
            {/* Left Column: Image & Chat */}
            <div className="lg:col-span-5 space-y-8">
              <div className="relative group rounded-xl overflow-hidden border border-slate-700 shadow-2xl bg-black">
                {currentImage && (
                  <img 
                    src={currentImage} 
                    alt="Uploaded Scene" 
                    className="w-full h-auto object-cover opacity-90 group-hover:opacity-100 transition-opacity" 
                  />
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <p className="text-xs font-medium text-slate-300 uppercase tracking-widest">Visual Inspiration</p>
                </div>
              </div>
              
              {/* Chat Widget */}
              {appState === AppState.GENERATED && (
                 <ChatInterface chatSession={chatSession} />
              )}
            </div>

            {/* Right Column: Story */}
            <div className="lg:col-span-7">
              {appState === AppState.ERROR ? (
                <div className="p-6 bg-red-900/20 border border-red-800 rounded-xl text-red-200">
                  <h3 className="text-lg font-bold mb-2">Connection Severed</h3>
                  <p>We couldn't reach the creative spirits. Please try uploading your image again.</p>
                  <button onClick={handleReset} className="mt-4 px-4 py-2 bg-red-800/50 hover:bg-red-800 rounded text-sm transition-colors">Try Again</button>
                </div>
              ) : (
                story && <StoryDisplay story={story} />
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
