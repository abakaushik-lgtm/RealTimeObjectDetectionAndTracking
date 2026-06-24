import React from 'react';
import type { TrackingStats } from '../types';
import { Activity, Users, Target, Zap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface StatsDashboardProps {
  stats: TrackingStats | null;
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ stats }) => {
  // Convert class distribution to array for Recharts
  const chartData = stats 
    ? Object.entries(stats.class_distribution).map(([name, count]) => ({ name, count }))
    : [];

  return (
    <div className="flex flex-col h-full space-y-6">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <Activity className="text-accent" /> Analytics Dashboard
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="metric-card bg-gradient-to-br from-surface to-surface/50 border-t-2 border-t-primary">
          <div className="flex items-center gap-3 text-textMuted mb-2">
            <Zap size={18} className="text-primary" />
            <span className="text-sm font-medium">Processing Speed</span>
          </div>
          <div className="text-3xl font-bold text-textMain">
            {stats ? stats.fps : 0} <span className="text-sm text-textMuted font-normal">FPS</span>
          </div>
        </div>

        <div className="metric-card bg-gradient-to-br from-surface to-surface/50 border-t-2 border-t-accent">
          <div className="flex items-center gap-3 text-textMuted mb-2">
            <Target size={18} className="text-accent" />
            <span className="text-sm font-medium">Active Tracks</span>
          </div>
          <div className="text-3xl font-bold text-textMain">
            {stats ? stats.active_tracks : 0}
          </div>
        </div>

        <div className="metric-card col-span-2 bg-gradient-to-br from-surface to-surface/50 border-t-2 border-t-purple-500">
          <div className="flex items-center gap-3 text-textMuted mb-2">
            <Users size={18} className="text-purple-500" />
            <span className="text-sm font-medium">Total Objects Seen</span>
          </div>
          <div className="text-3xl font-bold text-textMain">
            {stats ? stats.total_objects : 0}
          </div>
        </div>
      </div>

      <div className="glass-panel p-6 flex-grow flex flex-col">
        <h3 className="text-sm font-semibold text-textMuted mb-4">Class Distribution</h3>
        <div className="flex-grow min-h-[200px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                  cursor={{ fill: '#334155', opacity: 0.4 }}
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-textMuted text-sm">
              No objects currently detected.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
