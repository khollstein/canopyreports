import React from 'react';
import { Tree, Site } from '../../types';
import { useNavigate } from 'react-router-dom';

interface InfoPanelProps {
  selectedTree: Tree | null;
  selectedSite: Site | null;
  filteredTrees: Tree[];
  onClearSelection: () => void;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({
  selectedTree,
  selectedSite,
  filteredTrees,
  onClearSelection
}) => {
  const navigate = useNavigate();

  if (!selectedTree && !selectedSite) {
    return null;
  }

  return (
    <div className="absolute bottom-4 right-4 z-30">
      <div className="bg-gray-900/95 backdrop-blur-md rounded-xl border border-gray-700/50 shadow-2xl p-4 max-w-sm w-80">
        <button
          onClick={onClearSelection}
          className="absolute top-2 right-2 text-gray-400 hover:text-white transition-colors"
        >
          &times;
        </button>

        {selectedTree && (
          <div>
            <h3 className="text-lg font-semibold text-white">Tree {selectedTree.treeId || selectedTree.id}</h3>
            <p className="text-sm text-gray-300 mb-2">{selectedTree.species}</p>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Height:</span>
                <span className="text-white">{selectedTree.height?.toFixed(1)}m</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Health:</span>
                <span className={`capitalize font-medium ${
                  selectedTree.healthStatus === 'excellent' ? 'text-green-400' :
                  selectedTree.healthStatus === 'good' ? 'text-blue-400' :
                  selectedTree.healthStatus === 'fair' ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {selectedTree.healthStatus}
                </span>
              </div>
            </div>
            <button
              onClick={() => navigate(`/tree/${selectedTree.id}`)}
              className="mt-3 w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              View Full Report
            </button>
          </div>
        )}

        {selectedSite && !selectedTree && (
          <div>
            <h3 className="text-lg font-semibold text-white">{selectedSite.name}</h3>
            <p className="text-sm text-gray-300 mb-2">{selectedSite.location}</p>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Status:</span>
                <span className={`font-medium ${selectedSite.status === 'active' ? 'text-green-400' : 'text-gray-400'}`}>
                  {selectedSite.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Trees:</span>
                <span className="text-white">
                  {filteredTrees.filter(t => t.siteId === selectedSite.id).length}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
