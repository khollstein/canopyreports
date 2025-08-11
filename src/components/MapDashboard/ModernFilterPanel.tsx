import React, { useState } from 'react';
import { Search, X, ChevronDown } from 'lucide-react';
import { Site, Tree, ReportFilters } from '../../types';

interface ModernFilterPanelProps {
  sites: Site[];
  trees: Tree[];
  filters: ReportFilters;
  onFiltersChange: (filters: ReportFilters) => void;
}

export const ModernFilterPanel: React.FC<ModernFilterPanelProps> = ({
  sites,
  trees,
  filters,
  onFiltersChange
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSections, setExpandedSections] = useState({
    sites: true,
    species: false,
    health: false,
    dates: false
  });

  const uniqueSpecies = [...new Set(trees.map(tree => tree.species))];
  const healthStatuses = ['excellent', 'good', 'fair', 'poor'];

  const filteredSites = sites.filter(site =>
    site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    site.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSiteToggle = (siteId: string) => {
    const newSiteIds = filters.siteIds.includes(siteId)
      ? filters.siteIds.filter(id => id !== siteId)
      : [...filters.siteIds, siteId];
    
    onFiltersChange({ ...filters, siteIds: newSiteIds });
  };

  const handleSpeciesToggle = (species: string) => {
    const newSpecies = filters.treeSpecies.includes(species)
      ? filters.treeSpecies.filter(s => s !== species)
      : [...filters.treeSpecies, species];
    
    onFiltersChange({ ...filters, treeSpecies: newSpecies });
  };

  const handleHealthStatusToggle = (status: string) => {
    const newStatuses = filters.healthStatus.includes(status)
      ? filters.healthStatus.filter(s => s !== status)
      : [...filters.healthStatus, status];
    
    onFiltersChange({ ...filters, healthStatus: newStatuses });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      siteIds: [],
      treeSpecies: [],
      healthStatus: [],
      dateRange: filters.dateRange
    });
  };

  const hasActiveFilters = filters.siteIds.length > 0 || 
                          filters.treeSpecies.length > 0 || 
                          filters.healthStatus.length > 0;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700/50">
        {hasActiveFilters && (
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-gray-400">Active filters</span>
            <button
              onClick={clearAllFilters}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center space-x-1"
            >
              <X className="h-3 w-3" />
              <span>Clear all</span>
            </button>
          </div>
        )}

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search sites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400 text-sm"
          />
        </div>
      </div>

      {/* Filter Sections */}
      <div className="flex-1 overflow-y-auto">
        {/* Sites */}
        <div className="border-b border-gray-700/50">
          <button
            onClick={() => toggleSection('sites')}
            className="w-full p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <span className="font-medium text-gray-300">Sites</span>
              <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded">
                {filters.siteIds.length}/{filteredSites.length}
              </span>
            </div>
            <ChevronDown 
              className={`h-4 w-4 text-gray-400 transition-transform ${
                expandedSections.sites ? 'rotate-180' : ''
              }`}
            />
          </button>
          
          {expandedSections.sites && (
            <div className="px-4 pb-4 space-y-2 max-h-64 overflow-y-auto">
              {filteredSites.map(site => (
                <label key={site.id} className="flex items-center space-x-3 p-2 hover:bg-gray-800/50 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.siteIds.includes(site.id)}
                    onChange={() => handleSiteToggle(site.id)}
                    className="h-4 w-4 text-blue-600 rounded border-gray-500 bg-gray-700 focus:ring-blue-500"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-100 truncate">{site.name}</div>
                    <div className="text-xs text-gray-400 truncate">{site.location}</div>
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    site.status === 'active' 
                      ? 'bg-green-900/50 text-green-300 border border-green-700' 
                      : 'bg-gray-700 text-gray-300 border border-gray-600'
                  }`}>
                    {site.status}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Tree Species */}
        {uniqueSpecies.length > 0 && (
          <div className="border-b border-gray-700/50">
            <button
              onClick={() => toggleSection('species')}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <span className="font-medium text-gray-300">Species</span>
                <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded">
                  {filters.treeSpecies.length}/{uniqueSpecies.length}
                </span>
              </div>
              <ChevronDown 
                className={`h-4 w-4 text-gray-400 transition-transform ${
                  expandedSections.species ? 'rotate-180' : ''
                }`}
              />
            </button>
            
            {expandedSections.species && (
              <div className="px-4 pb-4 space-y-2 max-h-64 overflow-y-auto">
                {uniqueSpecies.map(species => (
                  <button
                    key={species}
                    onClick={() => handleSpeciesToggle(species)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      filters.treeSpecies.includes(species)
                        ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-600/50'
                        : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50 border border-transparent'
                    }`}
                  >
                    {species}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Health Status */}
        {trees.length > 0 && (
          <div className="border-b border-gray-700/50">
            <button
              onClick={() => toggleSection('health')}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors"
            >
              <div className="flex items-center space-x-2">
                <span className="font-medium text-gray-300">Health Status</span>
                <span className="text-xs text-gray-500 bg-gray-700 px-2 py-1 rounded">
                  {filters.healthStatus.length}/{healthStatuses.length}
                </span>
              </div>
              <ChevronDown 
                className={`h-4 w-4 text-gray-400 transition-transform ${
                  expandedSections.health ? 'rotate-180' : ''
                }`}
              />
            </button>
            
            {expandedSections.health && (
              <div className="px-4 pb-4 space-y-2">
                {healthStatuses.map(status => {
                  const count = trees.filter(tree => tree.healthStatus === status).length;
                  const color = status === 'excellent' ? 'green' :
                               status === 'good' ? 'blue' :
                               status === 'fair' ? 'yellow' : 'red';
                  
                  return (
                    <button
                      key={status}
                      onClick={() => handleHealthStatusToggle(status)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        filters.healthStatus.includes(status)
                          ? `bg-${color}-600/20 text-${color}-300 border border-${color}-600/50`
                          : 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50 border border-transparent'
                      }`}
                    >
                      <span className="capitalize">{status}</span>
                      <span className="text-xs">{count}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Date Range */}
        <div>
          <button
            onClick={() => toggleSection('dates')}
            className="w-full p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors"
          >
            <span className="font-medium text-gray-300">Date Range</span>
            <ChevronDown 
              className={`h-4 w-4 text-gray-400 transition-transform ${
                expandedSections.dates ? 'rotate-180' : ''
              }`}
            />
          </button>
          
          {expandedSections.dates && (
            <div className="px-4 pb-4 space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Start Date</label>
                <input
                  type="date"
                  value={filters.dateRange.start}
                  onChange={(e) => onFiltersChange({
                    ...filters,
                    dateRange: { ...filters.dateRange, start: e.target.value }
                  })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">End Date</label>
                <input
                  type="date"
                  value={filters.dateRange.end}
                  onChange={(e) => onFiltersChange({
                    ...filters,
                    dateRange: { ...filters.dateRange, end: e.target.value }
                  })}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white text-sm"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="p-4 border-t border-gray-700/50 bg-gray-900/50">
        <div className="text-sm text-gray-400 space-y-1">
          <div>Sites: {filters.siteIds.length > 0 ? filters.siteIds.length : 'All'}</div>
          <div>Trees: {trees.length}</div>
          {filters.treeSpecies.length > 0 && (
            <div>Species: {filters.treeSpecies.length} selected</div>
          )}
          {filters.healthStatus.length > 0 && (
            <div>Health: {filters.healthStatus.length} selected</div>
          )}
        </div>
      </div>
    </div>
  );
};