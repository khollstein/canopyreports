import React from 'react';
import { TreePine, MapPin, Activity } from 'lucide-react';

interface StatsSummaryProps {
  stats: {
    totalTrees: number;
    activeSites: number;
    treesNeedingWork: number;
  };
}

export const StatsSummary: React.FC<StatsSummaryProps> = ({ stats }) => {
  return (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-30">
      <div className="bg-gray-900/90 backdrop-blur-md text-white px-6 py-3 rounded-xl shadow-2xl border border-gray-700/50">
        <div className="flex items-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <TreePine className="h-4 w-4 text-emerald-400" />
            <span>{stats.totalTrees} Trees</span>
          </div>
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-blue-400" />
            <span>{stats.activeSites} Sites</span>
          </div>
          {stats.treesNeedingWork > 0 && (
            <div className="flex items-center space-x-2">
              <Activity className="h-4 w-4 text-amber-400" />
              <span>{stats.treesNeedingWork} Need Work</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
