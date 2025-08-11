import React, { useState, useEffect, useMemo } from 'react';
import { TreeMap } from './TreeMap';
import { ModernFilterPanel } from './ModernFilterPanel';
import { ReportFilters, Tree, Site } from '../../types';
import { useReportData } from '../../hooks/useReportData';
import { useNavigate } from 'react-router-dom';
import { 
  Loader2, 
  AlertCircle, 
  Filter, 
  BarChart3, 
  Download, 
  FileText, 
  Search,
  Layers,
  MapPin,
  TreePine,
  Activity,
  Zap,
  Database
} from 'lucide-react';
import { SupabaseSettings } from '../Settings/SupabaseSettings';
import { InfoPanel } from './InfoPanel';
import { StatsSummary } from './StatsSummary';
import { DashboardToolbar } from './DashboardToolbar';
import { useMapBounds } from '../../hooks/useMapBounds';
import { useDashboardStats } from '../../hooks/useDashboardStats';

export const MapDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [filters, setFilters] = useState<ReportFilters>({
    siteIds: [],
    treeSpecies: [],
    healthStatus: [],
    searchTerm: '',
    dateRange: {
      start: '2023-01-01',
      end: new Date().toISOString().split('T')[0]
    }
  });

  const [selectedTree, setSelectedTree] = useState<Tree | null>(null);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [showSupabaseSettings, setShowSupabaseSettings] = useState(false);

  const { sites: allSites, trees: allTrees, loading, error } = useReportData(filters);

  // The server now does the heavy lifting of filtering.
  // We can use the returned data directly.
  const filteredTrees = allTrees;
  const filteredSites = allSites;
  const mapBounds = useMapBounds(allSites);
  const stats = useDashboardStats(filteredSites, filteredTrees);

  // Load filters from URL on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const encodedFilters = urlParams.get('filters');
    
    if (encodedFilters) {
      try {
        const decodedFilters = JSON.parse(atob(encodedFilters));
        if (decodedFilters.siteIds || decodedFilters.treeSpecies || decodedFilters.healthStatus) {
          setFilters({
            siteIds: decodedFilters.siteIds || [],
            treeSpecies: decodedFilters.treeSpecies || [],
            healthStatus: decodedFilters.healthStatus || [],
            dateRange: decodedFilters.dateRange || filters.dateRange
          });
        }
      } catch (error) {
        console.warn('Failed to parse shared filters from URL:', error);
      }
    }
  }, []);

  const handleClearSelection = () => {
    setSelectedTree(null);
    setSelectedSite(null);
  };

  const handleTreeSelect = (tree: Tree) => {
    setSelectedTree(tree);
    // Find site by matching normalized IDs
    const site = allSites.find(s => s.id === tree.siteId);
    setSelectedSite(site || null);
  };

  const handleSiteSelect = (site: Site) => {
    setSelectedSite(site);
    setSelectedTree(null);
  };

  const handleQuickFilter = (type: string) => {
    switch (type) {
      case 'poor-health':
        setFilters(prev => ({ ...prev, healthStatus: ['poor'] }));
        break;
      case 'needs-work':
        // Filter trees that need work (don't change site selection)
        setFilters(prev => ({ 
          ...prev, 
          treeSpecies: [], // Clear other filters
          healthStatus: [] // Clear health filter
        }));
        break;
      case 'recent-inspection':
        const recentDate = new Date();
        recentDate.setMonth(recentDate.getMonth() - 3);
        setFilters(prev => ({ 
          ...prev, 
          dateRange: { 
            start: recentDate.toISOString().split('T')[0], 
            end: new Date().toISOString().split('T')[0] 
          }
        }));
        break;
    }
    setActiveModal(null);
  };

  const handleGenerateReport = () => {
    const reportFilters = {
      siteIds: filters.siteIds,
      treeSpecies: filters.treeSpecies,
      healthStatus: filters.healthStatus,
      dateRange: filters.dateRange,
      view: 'overview'
    };
    
    const params = new URLSearchParams();
    params.set('filters', btoa(JSON.stringify(reportFilters)));
    navigate(`/reports?${params.toString()}`);
  };

  const handleExportData = () => {
    if (filteredTrees.length === 0) {
      alert('No tree data available to export');
      return;
    }

    const csvData = filteredTrees.map(tree => ({
      'Tree ID': tree.id,
      'Site': tree.siteId,
      'Species': tree.species,
      'Height (m)': tree.height,
      'Diameter (cm)': tree.diameter,
      'Health Status': tree.healthStatus,
      'Last Inspection': tree.lastInspection
    }));

    const headers = Object.keys(csvData[0]);
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => 
        headers.map(header => {
          const value = row[header as keyof typeof row];
          if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tree-data-export-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="flex items-center space-x-3 text-white">
          <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
          <span className="text-lg">Loading tree data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-6 max-w-md">
          <div className="flex items-center space-x-3 text-red-400">
            <AlertCircle className="h-6 w-6" />
            <div>
              <h3 className="text-lg font-semibold">Error Loading Data</h3>
              <p className="text-red-300 mt-1">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const toolbarButtons = [
    {
      id: 'filters',
      icon: Filter,
      label: 'Filters',
      description: 'Filter by site, species, or health status',
      action: () => setActiveModal('filters')
    },
    {
      id: 'search',
      icon: Search,
      label: 'Search',
      description: 'Search for specific trees or sites',
      action: () => setActiveModal('search')
    },
    {
      id: 'stats',
      icon: BarChart3,
      label: 'Statistics',
      description: 'View tree health and site statistics',
      action: () => setActiveModal('stats')
    },
    {
      id: 'legend',
      icon: Layers,
      label: 'Map Legend',
      description: 'View map symbols and health indicators',
      action: () => setActiveModal('legend')
    },
    {
      id: 'quick-actions',
      icon: Zap,
      label: 'Quick Actions',
      description: 'Common filters and actions',
      action: () => setActiveModal('quick-actions')
    },
    {
      id: 'reports',
      icon: FileText,
      label: 'Generate Report',
      description: 'Create comprehensive tree reports',
      action: handleGenerateReport
    },
    {
      id: 'export',
      icon: Download,
      label: 'Export Data',
      description: 'Download tree data as CSV',
      action: handleExportData
    },
    {
      id: 'supabase-settings',
      icon: Database,
      label: 'Supabase Settings',
      description: 'Configure database connection',
      action: () => setShowSupabaseSettings(true)
    }
  ];

  return (
    <div className="h-screen flex flex-col bg-gray-900 overflow-hidden">
      {/* Main Content */}
      <div className="flex-1 relative">
        {/* Full Screen Map */}
        <div className="absolute inset-0">
          <TreeMap
            sites={filteredSites}
            trees={filteredTrees}
            selectedTree={selectedTree}
            selectedSite={selectedSite}
            onTreeSelect={handleTreeSelect}
            onSiteSelect={handleSiteSelect}
            bounds={mapBounds}
          />
        </div>

        <DashboardToolbar buttons={toolbarButtons} />

        <StatsSummary stats={stats} />

        <InfoPanel
          selectedTree={selectedTree}
          selectedSite={selectedSite}
          filteredTrees={filteredTrees}
          onClearSelection={handleClearSelection}
        />
      </div>

      {/* Modal Overlays */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-gray-900/95 backdrop-blur-md rounded-xl border border-gray-700/50 shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
            
            {/* Filters Modal */}
            {activeModal === 'filters' && (
              <div className="h-full flex flex-col">
                <div className="p-4 border-b border-gray-700/50">
                  <h3 className="text-lg font-semibold text-white">Filters</h3>
                </div>
                <div className="flex-1 overflow-hidden">
                  <ModernFilterPanel
                    sites={allSites}
                    trees={allTrees}
                    filters={filters}
                    onFiltersChange={setFilters}
                  />
                </div>
                <div className="p-4 border-t border-gray-700/50">
                  <button
                    onClick={() => setActiveModal(null)}
                    className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            )}

            {/* Other Modals */}
            {activeModal !== 'filters' && (
              <div className="p-6">
                {activeModal === 'search' && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Search Trees & Sites</h3>
                    <input
                      type="text"
                      placeholder="Search by tree ID, species, or site name..."
                      value={filters.searchTerm}
                      onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                      className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-white placeholder-gray-400"
                    />
                  </div>
                )}

                {activeModal === 'stats' && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Tree Statistics</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-4">
                        <div className="text-green-300 font-medium">Excellent</div>
                        <div className="text-3xl font-bold text-green-400">{stats.healthDistribution.excellent}</div>
                      </div>
                      <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
                        <div className="text-blue-300 font-medium">Good</div>
                        <div className="text-3xl font-bold text-blue-400">{stats.healthDistribution.good}</div>
                      </div>
                      <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4">
                        <div className="text-yellow-300 font-medium">Fair</div>
                        <div className="text-3xl font-bold text-yellow-400">{stats.healthDistribution.fair}</div>
                      </div>
                      <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4">
                        <div className="text-red-300 font-medium">Poor</div>
                        <div className="text-3xl font-bold text-red-400">{stats.healthDistribution.poor}</div>
                      </div>
                    </div>
                  </div>
                )}

                {activeModal === 'legend' && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Map Legend</h3>
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-300 mb-2">Tree Health Status</h4>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-3">
                            <div className="w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-md"></div>
                            <span className="text-sm text-gray-300">Excellent ({stats.healthDistribution.excellent})</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-md"></div>
                            <span className="text-sm text-gray-300">Good ({stats.healthDistribution.good})</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-4 h-4 bg-yellow-500 rounded-full border-2 border-white shadow-md"></div>
                            <span className="text-sm text-gray-300">Fair ({stats.healthDistribution.fair})</span>
                          </div>
                          <div className="flex items-center space-x-3">
                            <div className="w-4 h-4 bg-red-500 rounded-full border-2 border-white shadow-md"></div>
                            <span className="text-sm text-gray-300">Poor ({stats.healthDistribution.poor})</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeModal === 'quick-actions' && (
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                      <button
                        onClick={() => handleQuickFilter('poor-health')}
                        className="w-full text-left p-3 bg-red-900/20 border border-red-500/30 rounded-lg text-red-300 hover:bg-red-900/30 transition-colors"
                      >
                        <div className="font-medium">Poor Health Trees</div>
                        <div className="text-sm text-red-400">{stats.healthDistribution.poor} trees</div>
                      </button>
                      <button
                        onClick={() => handleQuickFilter('needs-work')}
                        className="w-full text-left p-3 bg-amber-900/20 border border-amber-500/30 rounded-lg text-amber-300 hover:bg-amber-900/30 transition-colors"
                      >
                        <div className="font-medium">Trees Needing Work</div>
                        <div className="text-sm text-amber-400">{stats.treesNeedingWork} trees</div>
                      </button>
                      <button
                        onClick={() => handleQuickFilter('recent-inspection')}
                        className="w-full text-left p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-900/30 transition-colors"
                      >
                        <div className="font-medium">Recent Inspections</div>
                        <div className="text-sm text-blue-400">Last 3 months</div>
                      </button>
                      <div className="border-t border-gray-700/50 pt-3 mt-3">
                        <button
                          onClick={handleGenerateReport}
                          className="w-full text-left p-3 bg-blue-900/20 border border-blue-500/30 rounded-lg text-blue-300 hover:bg-blue-900/30 transition-colors"
                        >
                          <div className="font-medium">Generate Report</div>
                          <div className="text-sm text-blue-400">Create comprehensive tree report</div>
                        </button>
                        <button
                          onClick={handleExportData}
                          className="w-full text-left p-3 mt-2 bg-emerald-900/20 border border-emerald-500/30 rounded-lg text-emerald-300 hover:bg-emerald-900/30 transition-colors"
                        >
                          <div className="font-medium">Export Data</div>
                          <div className="text-sm text-emerald-400">Download CSV of current data</div>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => setActiveModal(null)}
                  className="mt-6 w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Supabase Settings Modal */}
      {showSupabaseSettings && (
        <SupabaseSettings onClose={() => setShowSupabaseSettings(false)} />
      )}
    </div>
  );
};