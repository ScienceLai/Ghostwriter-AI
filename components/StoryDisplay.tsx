import React, { useState, useRef, useEffect } from 'react';
import { StoryData } from '../types';
import { generateSpeech } from '../services/geminiService';
import { decode, decodeAudioData } from '../utils/audioUtils';

interface StoryDisplayProps {
  story: StoryData;
}

export const StoryDisplay: React.FC<StoryDisplayProps> = ({ story }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Cleanup audio on unmount or story change
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [story]);

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {
        // ignore error if already stopped
      }
      audioSourceRef.current = null;
    }
    setIsPlaying(false);
  };

  const handleReadAloud = async () => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    setIsLoadingAudio(true);

    try {
      // Fetch Audio Data (raw PCM base64)
      const base64Audio = await generateSpeech(`${story.title}. ${story.content}`);
      
      if (!base64Audio) {
        throw new Error("No audio data received");
      }

      // Initialize Audio Context if needed
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      // Decode
      const audioBuffer = await decodeAudioData(
        decode(base64Audio),
        audioContextRef.current,
        24000,
        1
      );

      // Play
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => setIsPlaying(false);
      
      audioSourceRef.current = source;
      source.start();
      setIsPlaying(true);

    } catch (error) {
      console.error("Audio playback failed", error);
      alert("Could not generate or play audio.");
    } finally {
      setIsLoadingAudio(false);
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 shadow-xl animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-medium tracking-wider uppercase">
          {story.mood}
        </span>
        
        <button
          onClick={handleReadAloud}
          disabled={isLoadingAudio}
          className={`
            flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors
            ${isPlaying 
              ? "bg-red-500/20 text-red-300 hover:bg-red-500/30" 
              : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"}
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          {isLoadingAudio ? (
             <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
             </svg>
          ) : isPlaying ? (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" d="M6.75 5.25a.75.75 0 01.75-.75H9a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H7.5a.75.75 0 01-.75-.75V5.25zm7.5 0A.75.75 0 0115 4.5h1.5a.75.75 0 01.75.75v13.5a.75.75 0 01-.75.75H15a.75.75 0 01-.75-.75V5.25z" clipRule="evenodd" />
              </svg>
              Stop Narration
            </>
          ) : (
            <>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 001.5 12c0 2.485.586 4.833 1.66 6.895.32 1.157 1.518 1.905 2.66 1.905h1.932l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06zM18.584 5.106a.75.75 0 011.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 11-1.06-1.06 8.25 8.25 0 000-11.668.75.75 0 010-1.06z" />
                <path d="M15.932 7.757a.75.75 0 011.061 0 6 6 0 010 8.486.75.75 0 01-1.06-1.061 4.5 4.5 0 000-6.364.75.75 0 010-1.06z" />
              </svg>
              Read Aloud
            </>
          )}
        </button>
      </div>

      <h2 className="font-serif text-3xl md:text-4xl text-slate-100 mb-6 leading-tight">
        {story.title}
      </h2>
      
      <div className="font-serif text-lg md:text-xl text-slate-300 leading-relaxed whitespace-pre-line">
        {story.content}
      </div>

      <div className="mt-8 pt-6 border-t border-slate-700/50 flex gap-4 text-sm text-slate-500">
        <div className="flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
             <path d="M21.721 12.752a9.711 9.711 0 00-.945-5.003 12.754 12.754 0 01-4.339 2.708 18.991 18.991 0 01-.214 4.772 17.165 17.165 0 005.498-2.477zM14.634 15.55a17.324 17.324 0 00.332-4.647c-.952.227-1.945.347-2.966.347-1.021 0-2.014-.12-2.966-.347a17.515 17.515 0 00.332 4.647 17.387 17.387 0 005.268 0zM9.772 17.119a18.994 18.994 0 01-2.966-.347c-1.554.434-3.23.826-5.03 1.144a17.17 17.17 0 005.498 2.477 9.711 9.711 0 002.508-.43 18.997 18.997 0 01-.01-2.844zM5.334 7.749a12.748 12.748 0 014.339 2.708 18.99 18.99 0 01.214-4.772 17.165 17.165 0 00-5.498 2.477zM14.634 4.04a17.324 17.324 0 00-.332 4.647c.952-.227 1.945-.347 2.966-.347 1.021 0 2.014.12 2.966.347a17.515 17.515 0 00-.332-4.647 17.387 17.387 0 00-5.268 0zM9.772 6.881a18.997 18.997 0 012.966.347c1.554-.434 3.23-.826 5.03-1.144A17.17 17.17 0 0012.27 3.607 9.712 9.712 0 009.772 6.88z" />
          </svg>
          Ghostwritten by Gemini
        </div>
      </div>
    </div>
  );
};
