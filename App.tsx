import React, { useState } from 'react';
import { Header } from './components/Header';
import { LiveMonitor } from './components/LiveMonitor';
import { VideoUploader } from './components/VideoUploader';
import { ResultCard } from './components/ResultCard';
import { HistoryVisualizer } from './components/HistoryVisualizer';
import { analyzeContext, blobToBase64 } from './services/geminiService';
import { AnalysisStatus, EmotiAnalysis, HistoryItem, SocialContext, InputMode } from './types';
import { Activity, Camera, Upload, Settings2 } from 'lucide-react';

function App() {
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [inputMode, setInputMode] = useState<InputMode>(InputMode.LIVE);
  const [context, setContext] = useState<SocialContext>(SocialContext.CASUAL);
  
  const [currentResult, setCurrentResult] = useState<EmotiAnalysis | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleStartCapture = () => {
    setStatus(AnalysisStatus.RECORDING);
    setErrorMsg(null);
  };

  const handleFinishCapture = async (imageBlob: Blob, audioBlob: Blob) => {
    setStatus(AnalysisStatus.ANALYZING);
    try {
      const [imageBase64, audioBase64] = await Promise.all([
        blobToBase64(imageBlob),
        blobToBase64(audioBlob)
      ]);

      const result = await analyzeContext({
        type: 'live',
        image: imageBase64,
        audio: audioBase64
      }, context);
      
      handleSuccess(result);
    } catch (err) {
      handleError(err);
    }
  };

  const handleVideoUpload = async (file: File) => {
    setStatus(AnalysisStatus.ANALYZING);
    setErrorMsg(null);
    try {
      const base64Data = await blobToBase64(file);
      const result = await analyzeContext({
        type: 'video',
        data: base64Data,
        mimeType: file.type
      }, context);

      handleSuccess(result);
    } catch (err) {
      handleError(err);
    }
  };

  const handleSuccess = (result: EmotiAnalysis) => {
    setCurrentResult(result);
    setHistory(prev => [...prev, { ...result, id: Date.now().toString(), context }]);
    setStatus(AnalysisStatus.COMPLETE);
  };

  const handleError = (err: any) => {
    console.error(err);
    setErrorMsg("Analysis failed. Please try again.");
    setStatus(AnalysisStatus.ERROR);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col pb-20 font-inter">
      <Header />

      <main className="flex-1 w-full max-w-5xl mx-auto p-4 flex flex-col gap-8">
        
        {/* Intro Banner */}
        {status === AnalysisStatus.IDLE && !currentResult && (
           <div className="bg-gradient-to-br from-indigo-900/30 via-slate-900 to-purple-900/30 border border-indigo-500/20 rounded-2xl p-8 text-center shadow-lg">
             <h2 className="text-2xl font-bold text-white mb-3">Contextual Intelligence Bridge</h2>
             <p className="text-slate-400 max-w-2xl mx-auto leading-relaxed">
               Emoti-Sense uses <strong>Gemini 3 Pro</strong> to fuse visual body language and auditory tone, providing real-time social cues for accessibility. Select a mode and context below to begin.
             </p>
           </div>
        )}

        {/* Controls Section */}
        <section className="flex flex-col md:flex-row gap-6 items-stretch">
            
            {/* Context Selector */}
            <div className="flex-shrink-0 w-full md:w-64 bg-slate-900/50 border border-slate-800 rounded-2xl p-5 shadow-lg">
                <div className="flex items-center gap-2 mb-4 text-indigo-400">
                    <Settings2 className="w-5 h-5" />
                    <span className="font-semibold text-sm uppercase tracking-wide">Context</span>
                </div>
                <div className="flex flex-col gap-2">
                    {Object.values(SocialContext).map((ctx) => (
                        <button
                            key={ctx}
                            onClick={() => setContext(ctx)}
                            className={`px-4 py-3 rounded-xl text-left text-sm transition-all border ${
                                context === ctx 
                                ? 'bg-indigo-600/20 border-indigo-500 text-indigo-100' 
                                : 'bg-slate-800/50 border-transparent text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                            }`}
                        >
                            {ctx}
                        </button>
                    ))}
                </div>
            </div>

            {/* Input Area */}
            <div className="flex-1 flex flex-col gap-4">
                {/* Mode Tabs */}
                <div className="flex p-1 bg-slate-900/80 rounded-xl border border-slate-800 self-start">
                    <button
                        onClick={() => setInputMode(InputMode.LIVE)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            inputMode === InputMode.LIVE 
                            ? 'bg-slate-700 text-white shadow-sm' 
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        <Camera className="w-4 h-4" />
                        Live Camera
                    </button>
                    <button
                        onClick={() => setInputMode(InputMode.UPLOAD)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                            inputMode === InputMode.UPLOAD 
                            ? 'bg-slate-700 text-white shadow-sm' 
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                    >
                        <Upload className="w-4 h-4" />
                        Upload Video
                    </button>
                </div>

                {/* Input Component */}
                <div className="w-full">
                    {inputMode === InputMode.LIVE ? (
                        <LiveMonitor 
                            status={status}
                            onStartCapture={handleStartCapture}
                            onFinishCapture={handleFinishCapture}
                        />
                    ) : (
                        <VideoUploader 
                            status={status}
                            onAnalyze={handleVideoUpload}
                        />
                    )}
                </div>
            </div>
        </section>

        {/* Error State */}
        {status === AnalysisStatus.ERROR && (
             <div className="p-4 bg-red-900/20 border border-red-500/50 rounded-xl text-red-200 text-center text-sm animate-in fade-in zoom-in-95 duration-300">
                {errorMsg}
                <button onClick={() => setStatus(AnalysisStatus.IDLE)} className="block mx-auto mt-2 text-red-400 hover:text-red-300 font-medium">Try Again</button>
             </div>
        )}

        {/* Results Area */}
        {currentResult && (
            <section className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-slate-500 uppercase text-xs font-bold tracking-widest">
                        <Activity className="w-4 h-4" />
                        Analysis Report
                    </div>
                    <span className="text-xs text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                        {context}
                    </span>
                </div>
                <ResultCard analysis={currentResult} />
            </section>
        )}

        {/* History / Data Viz */}
        {history.length > 0 && (
            <section className="mt-4 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
               <HistoryVisualizer history={history} />
            </section>
        )}

      </main>
    </div>
  );
}

export default App;