import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ToolbarButton {
  id: string;
  icon: LucideIcon;
  label: string;
  description: string;
  action: () => void;
}

interface DashboardToolbarProps {
  buttons: ToolbarButton[];
}

export const DashboardToolbar: React.FC<DashboardToolbarProps> = ({ buttons }) => {
  return (
    <div className="absolute left-4 top-4 z-30">
      <div className="bg-gray-900/90 backdrop-blur-md rounded-xl border border-gray-700/50 shadow-2xl p-2 space-y-1">
        {buttons.map((button) => {
          const Icon = button.icon;
          return (
            <div key={button.id} className="relative group">
              <button
                onClick={button.action}
                className="w-12 h-12 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700/50 rounded-lg transition-all duration-200"
              >
                <Icon className="h-5 w-5" />
              </button>

              <div className="absolute left-full ml-3 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                <div className="bg-gray-900/95 backdrop-blur-md text-white px-3 py-2 rounded-lg shadow-xl border border-gray-700/50 whitespace-nowrap">
                  <div className="font-medium text-sm">{button.label}</div>
                  <div className="text-xs text-gray-400 mt-1">{button.description}</div>
                </div>
                <div className="absolute right-full top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-gray-900/95"></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
