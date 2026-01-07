import React from 'react';
import { ToneAnalysisResult } from '../types';

interface AnalysisResultProps {
  result: ToneAnalysisResult;
  onTryAgain: () => void;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ result, onTryAgain }) => {
  const isPass = result.passed;

  return (
    <div className={`w-full max-w-lg mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border-2 animate-fade-in-up ${isPass ? 'border-green-500' : 'border-orange-500'}`}>
      
      {/* Header */}
      <div className={`p-6 text-center text-white ${isPass ? 'bg-green-600' : 'bg-orange-600'}`}>
        <div className="text-6xl mb-2">
          {isPass ? '🎉' : '☝️'}
        </div>
        <h2 className="text-3xl font-bold mb-1">
          {isPass ? 'Passed!' : 'Needs Correction'}
        </h2>
        <p className="opacity-90 font-medium text-lg">Score: {result.score}/100</p>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-50 p-4 rounded-xl text-center">
            <p className="text-xs uppercase tracking-wider text-slate-500 mb-1">Detected</p>
            <p className="font-bold text-slate-800 text-lg">{result.detected_tone}</p>
          </div>
          <div className="bg-indigo-50 p-4 rounded-xl text-center">
             <p className="text-xs uppercase tracking-wider text-indigo-500 mb-1">Target</p>
             <p className="font-bold text-indigo-800 text-lg">{result.target_tone}</p>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-slate-800 mb-2">Feedback</h3>
          <p className="text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-lg border border-slate-100">
            "{result.feedback_text}"
          </p>
        </div>

        {result.correction_method && !isPass && (
          <div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">How to Fix It</h3>
            <div className="flex items-start gap-3 bg-orange-50 p-4 rounded-lg border border-orange-100">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-orange-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M12 12a4.006 4.006 0 00-4 4h8a4.006 4.006 0 00-4-4z" />
               </svg>
               <p className="text-orange-800 italic">
                 {result.correction_method}
               </p>
            </div>
          </div>
        )}

        <button
          onClick={onTryAgain}
          className="w-full py-4 bg-slate-900 text-white rounded-xl font-bold text-lg hover:bg-slate-800 transition-colors shadow-lg"
        >
          Try Again
        </button>

      </div>
    </div>
  );
};

export default AnalysisResult;
