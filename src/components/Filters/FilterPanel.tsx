import React, { useState, useMemo } from 'react';
import { Search, X, ChevronDown, Filter, MapPin, TreePine, Activity } from 'lucide-react';
import { Site, Tree, ReportFilters } from '../../types';

interface FilterPanelProps {
  sites: Site[];
  trees: Tree[];
  filters: ReportFilters;
  onFiltersChange: (filters: ReportFilters) => void;
}

export const FilterPanel: React.FC<FilterPanelProps> = ({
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

  const getTreesForSite = (siteId: string) => {
    return trees.filter(tree => tree.siteId === siteId);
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
    <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-4 md:p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-lg">
            <Filter className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-gray-100">Filters</h2>
            <p className="text-gray-400 text-sm md:text-base">Filter trees and sites</p>
          </div>
        </div>
        
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-sm text-blue-400 hover:text-blue-300 flex items-center space-x-1"
          >
            <X className="h-4 w-4" />
            <span>Clear all</span>
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search sites..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400"
        />
      </div>

      {/* Sites Section */}
      <div className="mb-6">
        <button
          onClick={() => toggleSection('sites')}
          className="w-full flex items-center justify-between p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors mb-3"
        >
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-blue-400" />
            <span className="font-medium text-gray-100">Sites</span>
            <span className="text-xs text-gray-400 bg-gray-600 px-2 py-1 rounded">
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
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {filteredSites.map(site => {
              const siteTreeCount = getTreesForSite(site.id).length;
              
              return (
                <label key={site.id} className="flex items-center space-x-3 p-2 hover:bg-gray-700 rounded-lg cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filters.siteIds.includes(site.id)}
                    onChange={() => handleSiteToggle(site.id)}
                    className="h-4 w-4 text-blue-600 rounded border-gray-500 bg-gray-700 focus:ring-blue-500"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-100 truncate">{site.name}</div>
                    <div className="text-xs text-gray-400 truncate">{site.location}</div>
                    <div className="text-xs text-blue-400">{siteTreeCount} trees</div>
                  </div>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    site.status === 'active' 
                      ? 'bg-green-900 text-green-300' 
                      : 'bg-gray-700 text-gray-300'
                  }`}>
                    {site.status}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Species Section */}
      {uniqueSpecies.length > 0 && (
        <div className="mb-6">
          <button
            onClick={() => toggleSection('species')}
            className="w-full flex items-center justify-between p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors mb-3"
          >
            <div className="flex items-center space-x-2">
              <TreePine className="h-4 w-4 text-emerald-400" />
              <span className="font-medium text-gray-100">Species</span>
              <span className="text-xs text-gray-400 bg-gray-600 px-2 py-1 rounded">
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
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {uniqueSpecies.map(species => (
                <button
                  key={species}
                  onClick={() => handleSpeciesToggle(species)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    filters.treeSpecies.includes(species)
                      ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-600/50'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-transparent'
                  }`}
                >
                  {species}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Health Status Section */}
      {trees.length > 0 && (
        <div className="mb-6">
          <button
            onClick={() => toggleSection('health')}
            className="w-full flex items-center justify-between p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors mb-3"
          >
            <div className="flex items-center space-x-2">
              <Activity className="h-4 w-4 text-red-400" />
              <span className="font-medium text-gray-100">Health Status</span>
              <span className="text-xs text-gray-400 bg-gray-600 px-2 py-1 rounded">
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
            <div className="space-y-2">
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
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600 border border-transparent'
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

      {/* Date Range Section */}
      <div>
        <button
          onClick={() => toggleSection('dates')}
          className="w-full flex items-center justify-between p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors mb-3"
        >
          <span className="font-medium text-gray-100">Date Range</span>
          <ChevronDown 
            className={`h-4 w-4 text-gray-400 transition-transform ${
              expandedSections.dates ? 'rotate-180' : ''
            }`}
          />
        </button>
        
        {expandedSections.dates && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Start Date</label>
              <input
                type="date"
                value={filters.dateRange.start}
                onChange={(e) => onFiltersChange({
                  ...filters,
                  dateRange: { ...filters.dateRange, start: e.target.value }
                })}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white text-sm"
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
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="mt-6 pt-4 border-t border-gray-700 bg-gray-900/50 rounded-lg p-3">
        <div className="text-sm text-gray-400 space-y-1">
          <div>Sites: {filters.siteIds.length > 0 ? `${filters.siteIds.length} selected` : 'All sites'}</div>
          <div>Trees: {trees.length} total</div>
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

// 3. In your parent component, apply filters consistently:

const applyFilters = (trees: Tree[], sites: Site[], filters: ReportFilters) => {
  let filteredTrees = trees;
  
  // Filter by selected sites
  if (filters.siteIds.length > 0) {
    const selectedSiteNames = sites
      .filter(site => filters.siteIds.includes(site.id))
      .map(site => site.name);
    
    filteredTrees = filteredTrees.filter(tree => 
      selectedSiteNames.includes(tree.clientSiteName)
    );
  }
  
  // Filter by species
  if (filters.treeSpecies.length > 0) {
    filteredTrees = filteredTrees.filter(tree => 
      filters.treeSpecies.includes(tree.species)
    );
  }
  
  // Filter by health status
  if (filters.healthStatus.length > 0) {
    filteredTrees = filteredTrees.filter(tree => 
      filters.healthStatus.includes(tree.healthStatus?.toLowerCase())
    );
  }
  
  // Filter by date range (if you have date fields)
  if (filters.dateRange.start) {
    filteredTrees = filteredTrees.filter(tree => 
      new Date(tree.dateAdded || tree.lastInspectionDate) >= new Date(filters.dateRange.start)
    );
  }
  
  if (filters.dateRange.end) {
    filteredTrees = filteredTrees.filter(tree => 
      new Date(tree.dateAdded || tree.lastInspectionDate) <= new Date(filters.dateRange.end)
    );
  }
  
  return filteredTrees;
};

// 4. Ensure your data loading uses consistent IDs:

const loadSitesFromDatabase = async () => {
  const { data, error } = await supabase
    .from('client_site_data')
    .select('*');
    
  if (error) throw error;
  
  return data.map(row => ({
    id: row.client_site_id,        // Use the actual primary key
    name: row.client_site_name,    // This is what trees reference
    location: row.address || row.location,
    latitude: parseFloat(row.lat),
    longitude: parseFloat(row.lon),
    status: row.approved === 'true' ? 'active' : 'inactive'
    // ... map other fields
  }));
};

const loadTreesFromDatabase = async () => {
  const { data, error } = await supabase
    .from('trees')
    .select('*');
    
  if (error) throw error;
  
  return data.map(row => ({
    id: row.primary_id,            // Use the actual primary key
    clientSiteName: row.client_site_name, // This links to sites
    species: row.species,
    healthStatus: row.health?.toLowerCase(),
    latitude: row.latitude,
    longitude: row.longitude,
    // ... map other fields
  }));
};