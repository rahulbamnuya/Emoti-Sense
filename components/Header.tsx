import React from 'react';
import { Ear, Eye, Zap } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/20">
            <Zap className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
              Emoti-Sense
            </h1>
            <p className="text-xs text-slate-400">Contextual Bridge</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-slate-400">
            <div className="hidden md:flex items-center gap-1">
                <Eye className="w-4 h-4 text-indigo-400" />
                <span>Visual</span>
            </div>
            <span className="hidden md:inline text-slate-700">|</span>
            <div className="hidden md:flex items-center gap-1">
                <Ear className="w-4 h-4 text-purple-400" />
                <span>Auditory</span>
            </div>
        </div>
      </div>
    </header>
  );
};