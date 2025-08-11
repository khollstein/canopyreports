import React, { useState, useMemo } from 'react';
import { Site, Tree } from '../../types';
import { Building, FileText, Download, Eye, Search, Filter, TreePine, BarChart3, DollarSign } from 'lucide-react';
import { SiteReport } from './SiteReport';

interface SiteReportSelectorProps {
  sites: Site[];
  trees: Tree[];
}

export const SiteReportSelector: React.FC<SiteReportSelectorProps> = ({ sites, trees }) => {
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');

  // Filter sites based on search and filters
  const filteredSites = useMemo(() => {
    return sites.filter(site => {
      const matchesSearch = site.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           site.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           site.manager.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = !selectedStatus || site.status === selectedStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [sites, searchTerm, selectedStatus]);

  // Calculate site statistics
  const siteStats = useMemo(() => {
    return filteredSites.map(site => {
      const siteTrees = trees.filter(tree => tree.siteId === site.id);
      const totalTrees = siteTrees.length;
      
      // Health distribution
      const healthCounts = {
        excellent: siteTrees.filter(t => t.healthStatus === 'excellent').length,
        good: siteTrees.filter(t => t.healthStatus === 'good').length,
        fair: siteTrees.filter(t => t.healthStatus === 'fair').length,
        poor: siteTrees.filter(t => t.healthStatus === 'poor').length
      };
      
      // Work requirements
      const workRequired = {
        pruning: siteTrees.filter(t => t.workPruning).length,
        removal: siteTrees.filter(t => t.workRemoval).length,
        testing: siteTrees.filter(t => t.workTesting).length,
        monitoring: siteTrees.filter(t => t.workMonitoring).length
      };
      
      // Financial summary
      const totalEstimatedCost = siteTrees.reduce((sum, tree) => sum + (tree.estimatedCostOfWorks || 0), 0);
      
      // Average measurements
      const avgHeight = totalTrees > 0 ? siteTrees.reduce((sum, tree) => sum + tree.height, 0) / totalTrees : 0;
      const avgAge = totalTrees > 0 ? siteTrees.reduce((sum, tree) => sum + tree.age, 0) / totalTrees : 0;
      
      return {
        site,
        totalTrees,
        healthCounts,
        workRequired,
        totalEstimatedCost,
        avgHeight,
        avgAge,
        siteTrees
      };
    });
  }, [filteredSites, trees]);

  const handleViewSiteReport = (site: Site) => {
    setSelectedSite(site);
  };

  const handleCloseSiteReport = () => {
    setSelectedSite(null);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency',
      currency: 'AUD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getHealthStatusColor = (status: string) => {
    switch (status) {
      case 'excellent':
        return 'bg-green-100 text-green-800';
      case 'good':
        return 'bg-blue-100 text-blue-800';
      case 'fair':
        return 'bg-yellow-100 text-yellow-800';
      case 'poor':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (selectedSite) {
    const siteTrees = trees.filter(tree => tree.siteId === selectedSite.id);
    return (
      <SiteReport
        site={selectedSite}
        trees={siteTrees}
        onClose={handleCloseSiteReport}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-4 md:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-lg">
              <Building className="h-6 w-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold text-gray-100">Site Reports</h2>
              <p className="text-gray-400 text-sm md:text-base">Generate comprehensive reports for each site</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search sites..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-100 placeholder-gray-400"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200 text-gray-100"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <div className="flex items-center text-sm text-gray-400">
            <Filter className="h-4 w-4 mr-1" />
            {filteredSites.length} of {sites.length} sites
          </div>
        </div>
      </div>

      {/* Site Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {siteStats.map(({ site, totalTrees, healthCounts, workRequired, totalEstimatedCost, avgHeight, avgAge }) => (
          <div key={site.id} className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 overflow-hidden hover:shadow-xl transition-shadow duration-200">
            {/* Site Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold">{site.name}</h3>
                  <p className="text-blue-100 text-sm">{site.location}</p>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  site.status === 'active' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {site.status}
                </span>
              </div>
            </div>

            {/* Site Stats */}
            <div className="p-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <div className="bg-emerald-100 p-3 rounded-lg mx-auto w-fit mb-2">
                    <TreePine className="h-6 w-6 text-emerald-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-100">{totalTrees}</p>
                  <p className="text-sm text-gray-400">Trees</p>
                </div>
                
                <div className="text-center">
                  <div className="bg-amber-100 p-3 rounded-lg mx-auto w-fit mb-2">
                    <BarChart3 className="h-6 w-6 text-amber-600" />
                  </div>
                  <p className="text-2xl font-bold text-gray-100">{avgHeight.toFixed(1)}m</p>
                  <p className="text-sm text-gray-400">Avg Height</p>
                </div>
                
                <div className="text-center">
                  <div className="bg-purple-100 p-3 rounded-lg mx-auto w-fit mb-2">
                    <DollarSign className="h-6 w-6 text-purple-600" />
                  </div>
                  <p className="text-lg font-bold text-gray-100">{formatCurrency(totalEstimatedCost)}</p>
                  <p className="text-sm text-gray-400">Est. Cost</p>
                </div>
              </div>

              {/* Health Distribution */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-300 mb-3">Health Status Distribution</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {Object.entries(healthCounts).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize ${getHealthStatusColor(status)}`}>
                        {status}
                      </span>
                      <span className="text-sm font-medium text-gray-100">{count}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Work Requirements */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-300 mb-3">Work Requirements</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Pruning:</span>
                    <span className="font-medium">{workRequired.pruning}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Removal:</span>
                    <span className="font-medium">{workRequired.removal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Testing:</span>
                    <span className="font-medium">{workRequired.testing}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Monitoring:</span>
                    <span className="font-medium">{workRequired.monitoring}</span>
                  </div>
                </div>
              </div>

              {/* Site Details */}
              <div className="border-t border-gray-700 pt-4 mb-6">
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Manager:</span>
                    <span className="font-medium">{site.manager}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Created:</span>
                    <span className="font-medium">{new Date(site.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => handleViewSiteReport(site)}
                className="w-full inline-flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <FileText className="h-4 w-4" />
                <span>Generate Site Report</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredSites.length === 0 && (
        <div className="bg-gray-800 rounded-xl shadow-lg border border-gray-700 p-8 text-center">
          <Building className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-100 mb-2">No Sites Found</h3>
          <p className="text-gray-400">
            {sites.length === 0 
              ? 'No sites available. Please check your data connection.'
              : 'No sites match your current filters. Try adjusting your search criteria.'
            }
          </p>
        </div>
      )}
    </div>
  );
};