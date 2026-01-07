import React, { useState } from 'react';
import AudioRecorder from './components/AudioRecorder';
import AnalysisResult from './components/AnalysisResult';
import { ToneAnalysisResult, RecorderStatus } from './types';
import { analyzeTone } from './services/geminiService';
import { SAMPLE_PHRASES } from './constants';

const App: React.FC = () => {
  const [targetText, setTargetText] = useState<string>("学校 (xué xiào)");
  const [recorderStatus, setRecorderStatus] = useState<RecorderStatus>(RecorderStatus.IDLE);
  const [analysisResult, setAnalysisResult] = useState<ToneAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRecordingComplete = async (audioBase64: string) => {
    setRecorderStatus(RecorderStatus.PROCESSING);
    setError(null);
    try {
      const result = await analyzeTone(audioBase64, targetText);
      setAnalysisResult(result);
      setRecorderStatus(RecorderStatus.FINISHED);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze audio. Please try again.");
      setRecorderStatus(RecorderStatus.IDLE);
    }
  };

  const resetFlow = () => {
    setAnalysisResult(null);
    setRecorderStatus(RecorderStatus.IDLE);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
      
      {/* Header */}
      <header className="bg-white border-b border-slate-200 py-6 sticky top-0 z-50">
        <div className="max-w-md mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🧑‍🏫</span>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
              Strict Mandarin<br/>
              <span className="text-indigo-600">Tone Coach</span>
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-8 space-y-8">
        
        {/* Input Section - Only show when not finished */}
        {recorderStatus !== RecorderStatus.FINISHED && (
          <div className="space-y-4 animate-fade-in">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <label htmlFor="target-input" className="block text-sm font-semibold text-slate-500 mb-2 uppercase tracking-wide">
                Target Word / Phrase
              </label>
              <input
                id="target-input"
                type="text"
                value={targetText}
                onChange={(e) => setTargetText(e.target.value)}
                placeholder="e.g. 你好 (nǐ hǎo)"
                className="w-full text-2xl font-bold text-center border-b-2 border-slate-200 focus:border-indigo-600 focus:outline-none py-2 bg-transparent transition-colors placeholder:text-slate-300"
              />
              
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                 {SAMPLE_PHRASES.map((phrase, idx) => (
                   <button
                    key={idx}
                    onClick={() => setTargetText(`${phrase.text} (${phrase.pinyin})`)}
                    className="text-xs px-3 py-1.5 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-600 transition-colors text-slate-600 font-medium"
                   >
                     {phrase.text}
                   </button>
                 ))}
              </div>
            </div>
            
            <div className="text-center p-4">
               <h3 className="text-lg font-medium text-slate-700 mb-1">Read Aloud</h3>
               <p className="text-slate-500">Pay attention to the tones!</p>
            </div>
          </div>
        )}

        {/* Recorder or Result */}
        <div className="min-h-[300px] flex items-center justify-center">
          {error && (
             <div className="w-full bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 text-center mb-6">
               {error}
               <button onClick={resetFlow} className="block w-full mt-2 text-sm font-bold underline">Try Again</button>
             </div>
          )}

          {recorderStatus === RecorderStatus.FINISHED && analysisResult ? (
            <AnalysisResult result={analysisResult} onTryAgain={resetFlow} />
          ) : (
            <AudioRecorder 
              onRecordingComplete={handleRecordingComplete} 
              status={recorderStatus}
              setStatus={setRecorderStatus}
            />
          )}
        </div>
      </main>

      {/* Footer info about model */}
      <footer className="fixed bottom-4 w-full text-center pointer-events-none">
         <p className="text-[10px] text-slate-400">Powered by Gemini 2.5 Audio Model</p>
      </footer>
    </div>
  );
};

export default App;
