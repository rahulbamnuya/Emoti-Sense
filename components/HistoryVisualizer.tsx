import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { HistoryItem } from '../types';

interface HistoryVisualizerProps {
  history: HistoryItem[];
}

export const HistoryVisualizer: React.FC<HistoryVisualizerProps> = ({ history }) => {
  if (history.length < 2) {
      return (
          <div className="w-full h-48 flex items-center justify-center bg-slate-900/30 rounded-xl border border-slate-800 text-slate-500 text-sm">
              Complete more scans to see emotional trends.
          </div>
      )
  }

  // Transform data for chart
  const data = history.map((item, index) => ({
    name: `Scan ${index + 1}`,
    valence: item.emotionalValence,
    confidence: item.confidenceScore,
  })).slice(-10); // Last 10 scans

  return (
    <div className="w-full bg-slate-900/50 border border-slate-800 rounded-xl p-4">
      <h3 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
        <span className="w-1 h-4 bg-indigo-500 rounded-full"></span>
        Recent Emotional Trend
      </h3>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorValence" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
            <XAxis dataKey="name" hide />
            <YAxis stroke="#64748b" fontSize={10} domain={[-10, 10]} />
            <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc' }}
                itemStyle={{ color: '#818cf8' }}
            />
            <Area type="monotone" dataKey="valence" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorValence)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};