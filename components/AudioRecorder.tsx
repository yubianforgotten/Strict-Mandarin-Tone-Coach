import React, { useState, useRef, useEffect } from 'react';
import { RecorderStatus } from '../types';

interface AudioRecorderProps {
  onRecordingComplete: (audioBase64: string) => void;
  status: RecorderStatus;
  setStatus: (status: RecorderStatus) => void;
}

const AudioRecorder: React.FC<AudioRecorderProps> = ({ onRecordingComplete, status, setStatus }) => {
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    };
  }, [mediaRecorder]);

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        chunksRef.current = []; // Reset chunks
        const reader = new FileReader();
        reader.readAsDataURL(blob);
        reader.onloadend = () => {
          const base64String = reader.result as string;
          // Remove the Data-URI prefix to get raw base64
          const base64Data = base64String.split(',')[1];
          onRecordingComplete(base64Data);
        };
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setStatus(RecorderStatus.RECORDING);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      setError("Cannot access microphone. Please verify permissions.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      mediaRecorder.stop();
      setStatus(RecorderStatus.PROCESSING);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setStatus(RecorderStatus.PROCESSING);
      const reader = new FileReader();
      reader.onload = () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(',')[1];
        onRecordingComplete(base64Data);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">
      <div className="relative">
        {status === RecorderStatus.RECORDING && (
          <div className="absolute inset-0 rounded-full bg-red-400 opacity-75 animate-ping"></div>
        )}
        <button
          onClick={status === RecorderStatus.RECORDING ? stopRecording : startRecording}
          disabled={status === RecorderStatus.PROCESSING}
          className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-xl ${
            status === RecorderStatus.RECORDING
              ? 'bg-red-600 hover:bg-red-700'
              : status === RecorderStatus.PROCESSING
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {status === RecorderStatus.PROCESSING ? (
            <svg className="animate-spin h-8 w-8 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : status === RecorderStatus.RECORDING ? (
             <div className="w-8 h-8 bg-white rounded-md"></div>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-white">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            </svg>
          )}
        </button>
      </div>

      <div className="text-center text-slate-600">
        {status === RecorderStatus.RECORDING ? (
          <p className="animate-pulse font-medium text-red-600">Recording... Tap to stop</p>
        ) : status === RecorderStatus.PROCESSING ? (
          <p className="text-indigo-600 font-medium">Analyzing tones...</p>
        ) : (
          <p>Tap microphone to read</p>
        )}
      </div>

      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
      
      <div className="w-full flex items-center justify-center gap-2 mt-4 text-sm text-slate-400">
        <span className="h-px w-16 bg-slate-200"></span>
        <span>OR UPLOAD AUDIO</span>
        <span className="h-px w-16 bg-slate-200"></span>
      </div>

      <input
        type="file"
        accept="audio/*"
        onChange={handleFileUpload}
        className="block w-full text-sm text-slate-500
          file:mr-4 file:py-2 file:px-4
          file:rounded-full file:border-0
          file:text-sm file:font-semibold
          file:bg-indigo-50 file:text-indigo-700
          hover:file:bg-indigo-100
          cursor-pointer
        "
      />
    </div>
  );
};

export default AudioRecorder;
