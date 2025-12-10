import React, { useState } from 'react';
import { EmotiAnalysis } from '../types';
import { Brain, MessageSquare, AlertTriangle, CheckCircle2, Volume2, StopCircle, Lightbulb, Zap } from 'lucide-react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

interface ResultCardProps {
  analysis: EmotiAnalysis | null;
}

export const ResultCard: React.FC<ResultCardProps> = ({ analysis }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!analysis) return null;

  const isPositive = analysis.emotionalValence >= 0;
  
  // Data for Radar Chart
  const radarData = [
    { subject: 'Joy', A: analysis.emotionalSpectrum.joy, fullMark: 10 },
    { subject: 'Trust', A: analysis.emotionalSpectrum.trust, fullMark: 10 },
    { subject: 'Fear', A: analysis.emotionalSpectrum.fear, fullMark: 10 },
    { subject: 'Surprise', A: analysis.emotionalSpectrum.surprise, fullMark: 10 },
    { subject: 'Sadness', A: analysis.emotionalSpectrum.sadness, fullMark: 10 },
    { subject: 'Anger', A: analysis.emotionalSpectrum.anger, fullMark: 10 },
  ];

  const handleSpeak = () => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const textToSpeak = `The cue is: ${analysis.finalCue}. Discrepancy detected: ${analysis.discrepancyCheck}. Suggestion: ${analysis.coachingTips[0]}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.lang.includes('en') && v.name.includes('Google')) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  return (
    <div className="space-y-6">
        
        {/* Main Insight Card */}
        <div className="w-full bg-slate-800/60 backdrop-blur-md border border-slate-700 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none group-hover:bg-indigo-500/20 transition-all duration-1000"></div>
            
            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-2">
                        <div className="bg-indigo-500/20 p-1.5 rounded-lg">
                            <Zap className="w-4 h-4 text-indigo-400" />
                        </div>
                        <h3 className="text-xs font-bold tracking-widest text-indigo-300 uppercase">Primary Interpretation</h3>
                    </div>
                    <button 
                        onClick={handleSpeak}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-700/50 hover:bg-indigo-600 text-slate-300 hover:text-white transition-all text-xs font-medium border border-slate-600/50 hover:border-indigo-500"
                    >
                        {isSpeaking ? <StopCircle className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        {isSpeaking ? "Stop" : "Listen"}
                    </button>
                </div>
                
                <p className="text-2xl md:text-4xl font-light text-white leading-tight mb-6">
                "{analysis.finalCue}"
                </p>

                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800/50 flex items-start gap-3">
                    <Brain className="w-5 h-5 text-purple-400 mt-1 flex-shrink-0" />
                    <div>
                        <h4 className="text-sm font-semibold text-purple-300 mb-1">Discrepancy Analysis</h4>
                        <p className="text-sm text-slate-300 leading-relaxed">{analysis.discrepancyCheck}</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Detailed Breakdown Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Visual & Audio Details */}
            <div className="lg:col-span-1 space-y-4">
                <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-400"></div> Visual Cues
                    </h4>
                    <p className="text-sm text-slate-300 leading-relaxed">{analysis.visualAnalysis}</p>
                </div>
                <div className="bg-slate-900/50 p-5 rounded-2xl border border-slate-800">
                    <h4 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-purple-400"></div> Auditory Cues
                    </h4>
                    <p className="text-sm text-slate-300 leading-relaxed">{analysis.auditoryAnalysis}</p>
                </div>
            </div>

            {/* Emotional Spectrum Radar */}
            <div className="lg:col-span-1 bg-slate-900/50 border border-slate-800 rounded-2xl p-4 flex flex-col items-center justify-center relative min-h-[300px]">
                <h4 className="absolute top-5 left-5 text-xs font-bold text-slate-500 uppercase">Emotional Spectrum</h4>
                <div className="w-full h-full max-h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                            <PolarGrid stroke="#334155" />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                            <PolarRadiusAxis angle={30} domain={[0, 10]} tick={false} axisLine={false} />
                            <Radar
                                name="Emotion"
                                dataKey="A"
                                stroke="#818cf8"
                                strokeWidth={2}
                                fill="#818cf8"
                                fillOpacity={0.4}
                            />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                                itemStyle={{ color: '#818cf8' }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Coaching & Metrics */}
            <div className="lg:col-span-1 flex flex-col gap-4">
                 {/* Metrics */}
                 <div className="grid grid-cols-2 gap-4">
                    <div className={`p-4 rounded-2xl border ${isPositive ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
                        <div className="flex items-center gap-2 mb-2">
                            {isPositive ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <AlertTriangle className="w-4 h-4 text-red-400" />}
                            <span className={`text-xs font-bold uppercase ${isPositive ? 'text-green-400' : 'text-red-400'}`}>Valence</span>
                        </div>
                        <span className={`text-2xl font-bold ${isPositive ? 'text-green-300' : 'text-red-300'}`}>
                            {analysis.emotionalValence > 0 ? '+' : ''}{analysis.emotionalValence}
                        </span>
                    </div>
                    <div className="p-4 rounded-2xl border bg-indigo-500/10 border-indigo-500/20">
                         <div className="flex items-center gap-2 mb-2">
                            <MessageSquare className="w-4 h-4 text-indigo-400" />
                            <span className="text-xs font-bold uppercase text-indigo-400">Confidence</span>
                        </div>
                        <span className="text-2xl font-bold text-indigo-300">{analysis.confidenceScore}%</span>
                    </div>
                </div>

                {/* Coaching Tips */}
                <div className="flex-1 bg-slate-800/30 border border-slate-700 rounded-2xl p-5">
                    <h4 className="text-xs font-bold text-yellow-500 uppercase mb-4 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4" /> Coaching Tips
                    </h4>
                    <ul className="space-y-3">
                        {analysis.coachingTips.map((tip, idx) => (
                            <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                                <span className="text-slate-600 mt-1">•</span>
                                {tip}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

        </div>
    </div>
  );
};