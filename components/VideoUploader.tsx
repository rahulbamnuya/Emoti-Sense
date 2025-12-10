import React, { useRef, useState } from 'react';
import { Upload, FileVideo, X, Play, Loader2 } from 'lucide-react';
import { AnalysisStatus } from '../types';

interface VideoUploaderProps {
  status: AnalysisStatus;
  onAnalyze: (file: File) => void;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({ status, onAnalyze }) => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setVideoFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        setVideoFile(file);
        setPreviewUrl(URL.createObjectURL(file));
      }
    }
  };

  const clearFile = () => {
    setVideoFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="w-full bg-slate-900/50 border border-slate-700 rounded-2xl p-6 shadow-xl">
      {!videoFile ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            cursor-pointer border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center transition-all
            ${isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/50'}
          `}
        >
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 text-indigo-400">
            <Upload className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-medium text-slate-200">Upload Video for Analysis</h3>
          <p className="text-sm text-slate-400 mt-2">Drag & drop or click to browse</p>
          <p className="text-xs text-slate-500 mt-1">MP4, WebM, MOV (Max 20MB recommended)</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden bg-black aspect-video border border-slate-700 group">
            <video 
              src={previewUrl!} 
              controls 
              className="w-full h-full object-contain"
            />
            <button
              onClick={clearFile}
              className="absolute top-2 right-2 p-2 bg-black/60 hover:bg-red-500/80 rounded-full text-white transition-colors backdrop-blur-sm"
              title="Remove Video"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                <FileVideo className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">{videoFile.name}</p>
                <p className="text-xs text-slate-500">{(videoFile.size / (1024 * 1024)).toFixed(2)} MB</p>
              </div>
            </div>

            {status === AnalysisStatus.ANALYZING ? (
              <button disabled className="px-6 py-3 bg-slate-700 text-slate-300 rounded-xl flex items-center gap-2 cursor-wait font-semibold">
                <Loader2 className="w-5 h-5 animate-spin" />
                Analyzing...
              </button>
            ) : (
              <button 
                onClick={() => onAnalyze(videoFile)}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl flex items-center gap-2 transition-colors font-semibold shadow-lg shadow-indigo-500/20"
              >
                <Play className="w-5 h-5 fill-current" />
                Analyze Context
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};