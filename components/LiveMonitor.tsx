import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Loader2, Play, Square } from 'lucide-react';
import { AnalysisStatus } from '../types';

interface LiveMonitorProps {
  status: AnalysisStatus;
  onStartCapture: () => void;
  onFinishCapture: (imageBlob: Blob, audioBlob: Blob) => void;
}

export const LiveMonitor: React.FC<LiveMonitorProps> = ({ status, onStartCapture, onFinishCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const MAX_RECORDING_TIME = 10000; // 10 seconds
  const [recordingTime, setRecordingTime] = useState(0);
  const timerRef = useRef<number | null>(null);

  const [hasPermission, setHasPermission] = useState<boolean>(false);

  // Initialize Media Stream
  useEffect(() => {
    const startMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: true,
        });
        
        mediaStreamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setHasPermission(true);
      } catch (err) {
        console.error("Error accessing media devices:", err);
        setHasPermission(false);
      }
    };

    startMedia();

    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        if (timerRef.current) clearInterval(timerRef.current);
        setRecordingTime(0);
    }
  }, []);

  const startRecording = useCallback(() => {
    if (!mediaStreamRef.current) return;

    audioChunksRef.current = [];
    const audioTrack = mediaStreamRef.current.getAudioTracks()[0];
    const audioStream = new MediaStream([audioTrack]);
    
    const recorder = new MediaRecorder(audioStream, { mimeType: 'audio/webm' });
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };

    recorder.onstop = async () => {
      const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
      
      // Capture video frame from the end of the recording
      if (videoRef.current) {
        const canvas = document.createElement('canvas');
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(videoRef.current, 0, 0);
        
        canvas.toBlob((imageBlob) => {
            if (imageBlob && audioBlob) {
                onFinishCapture(imageBlob, audioBlob);
            }
        }, 'image/jpeg', 0.8);
      }
    };

    recorder.start();
    onStartCapture();
    setRecordingTime(0);

    // Timer for UI
    const startTime = Date.now();
    timerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startTime;
        setRecordingTime(elapsed);
        if (elapsed >= MAX_RECORDING_TIME) {
            stopRecording();
        }
    }, 100);

  }, [onStartCapture, onFinishCapture, stopRecording]);


  return (
    <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border border-slate-700 group">
      {!hasPermission && (
        <div className="absolute inset-0 flex items-center justify-center text-slate-400">
          <p>Requesting Permissions...</p>
        </div>
      )}
      
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`w-full h-full object-cover transform scale-x-[-1] transition-opacity duration-500 ${hasPermission ? 'opacity-100' : 'opacity-0'}`}
      />

      {/* Overlays */}
      <div className="absolute top-4 right-4 flex gap-2">
        <div className="bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-2 text-xs font-mono text-red-400 border border-red-500/30">
          <div className={`w-2 h-2 bg-red-500 rounded-full ${status === AnalysisStatus.RECORDING ? 'animate-pulse' : ''}`} />
          {status === AnalysisStatus.RECORDING ? 'RECORDING' : 'LIVE FEED'}
        </div>
      </div>

      {/* Progress Bar for Recording */}
      {status === AnalysisStatus.RECORDING && (
          <div className="absolute top-0 left-0 h-1 bg-red-500 transition-all duration-100 z-10" style={{ width: `${(recordingTime / MAX_RECORDING_TIME) * 100}%` }} />
      )}

      {/* Controls Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent flex justify-center items-end transition-opacity duration-300">
        {status === AnalysisStatus.ANALYZING ? (
            <div className="flex flex-col items-center gap-3 animate-pulse">
                <Loader2 className="w-12 h-12 text-indigo-400 animate-spin" />
                <span className="text-indigo-200 font-medium tracking-wider">FUSING SENSORY DATA...</span>
            </div>
        ) : status === AnalysisStatus.RECORDING ? (
             <button 
                onClick={stopRecording}
                className="flex flex-col items-center gap-2 group cursor-pointer"
             >
                <div className="w-20 h-20 rounded-full border-4 border-red-500 flex items-center justify-center bg-red-500/20 group-hover:bg-red-500/40 transition-all scale-110">
                    <Square className="w-8 h-8 text-red-500 fill-current" />
                </div>
                <span className="text-red-200 font-medium tracking-wider text-sm mt-2">STOP ANALYSIS</span>
            </button>
        ) : (
            <button 
                onClick={startRecording}
                disabled={!hasPermission}
                className="group relative flex items-center justify-center gap-3 px-8 py-4 bg-white text-slate-900 rounded-full hover:bg-indigo-50 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed font-bold text-lg shadow-[0_0_20px_rgba(255,255,255,0.3)]"
            >
                <div className="absolute inset-0 rounded-full border-2 border-white opacity-0 group-hover:animate-ping" />
                <Play className="w-6 h-6 fill-slate-900" />
                <span>Start Analysis</span>
            </button>
        )}
      </div>
    </div>
  );
};